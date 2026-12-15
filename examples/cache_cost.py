"""拆一条 Claude 原生格式的最终 usage。离线练习，不读取文件或发起请求。

仅估算普通文本、缓存和输出这五项。示例价取自 2026-12-15 易拓 AI
claude 分组 standard 档的 claude-opus-4-8，单位为站内额度。
不同协议下同名字段可能含义不同。实际扣费以供应商账单为准。
"""
from decimal import Decimal
from typing import NamedTuple


class Estimate(NamedTuple):
    total_input: int
    output: int
    credits: Decimal


def tokens(row, key):
    if not isinstance(row, dict) or key not in row:
        raise ValueError("缺少字段 " + key)
    n = row[key]
    if type(n) is not int or n < 0:
        raise ValueError(key + " 必须为非负整数")
    return n


def estimate(usage):
    """只接受一条最终用量。写入为正时，必须给出两档明细，零值也写明。"""
    new = tokens(usage, "input_tokens")
    out = tokens(usage, "output_tokens")
    read = tokens(usage, "cache_read_input_tokens")
    written = tokens(usage, "cache_creation_input_tokens")
    detail = usage.get("cache_creation")
    if detail is None and written == 0:
        five, hour = 0, 0
    else:
        five = tokens(detail, "ephemeral_5m_input_tokens")
        hour = tokens(detail, "ephemeral_1h_input_tokens")
        if five + hour != written:
            raise ValueError("两档写入量之和与写入总量不符")

    # 每百万 token 单价为 12、60、1.2、15、24。先放大十倍用整数计价。
    units = 120 * new + 600 * out + 12 * read + 150 * five + 240 * hour
    # 单个整数单位等于千万分之一额度。构造十进制数，无二进制小数舍入。
    amount = Decimal(str(units) + "e-7")
    return Estimate(new + read + written, out, amount)


def sample(read, five, hour, output=500):
    """造一条模拟用量，另有 500 个普通输入 token。"""
    return {
        "input_tokens": 500,
        "output_tokens": output,
        "cache_read_input_tokens": read,
        "cache_creation_input_tokens": five + hour,
        "cache_creation": {
            "ephemeral_5m_input_tokens": five,
            "ephemeral_1h_input_tokens": hour,
        },
    }


if __name__ == "__main__":
    examples = [
        ("已建缓存全读", sample(10000, 0, 0)),
        ("全写 5 分钟", sample(0, 10000, 0)),
        ("全写 1 小时", sample(0, 0, 10000)),
        ("混合读写", sample(6000, 3000, 1000)),
    ]
    for name, case in examples:
        x = estimate(case)
        print(f"{name}  总输入 {x.total_input}（普通 {case['input_tokens']}、"
              f"缓存读 {case['cache_read_input_tokens']}、"
              f"缓存写 {case['cache_creation_input_tokens']}）"
              f"  输出 {x.output}  额度 {x.credits:f}")
