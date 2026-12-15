"""单次任务对账练习，全部记录均为模拟。同日、同一时区、同一账户和计价单位。"""
from decimal import Decimal
from typing import NamedTuple


class Row(NamedTuple):
    event: str  # 一笔最终消费的唯一编号，跨文件不变
    at: str     # 同日、同一时区、补齐两位的时分秒
    key: str    # 演示别名
    model: str
    cost: str   # 非负十进制字符串


model = "gpt-6.2-sol"
rows = [
    Row("D", "14:02:21", "演示专用", model, "0.034"),
    Row("C", "14:02:19", "演示专用", model, "0.008"),
    Row("B", "14:02:18", "办公", model, "0.015"),
    Row("A", "14:02:17", "演示专用", model, "0.012"),
]


def merge(records):
    """只折叠同一编号、内容完全相同的已结算记录。"""
    seen = {}
    for r in records:
        if not r.event.strip():
            raise ValueError("缺少流水号")
        if r.event in seen and seen[r.event] != r:
            raise ValueError(f"流水 {r.event} 内容冲突")
        seen[r.event] = r
    return seen


def total(records):
    values = [Decimal(r.cost) for r in records]
    if not all(v.is_finite() and v >= 0 for v in values):
        raise ValueError("仅支持非负的最终消费")
    return sum(values, Decimal("0"))


def candidates(records):
    return [r for r in records if "14:02:17" <= r.at <= "14:02:20"
            and r.key == "演示专用" and r.model == model]


def confirmed(records, event_ids):
    """必须另有完整的任务到流水号的映射。按流水号查全表。"""
    if isinstance(event_ids, (str, bytes)):
        raise ValueError("请传入流水号集合")
    ids = set() if event_ids is None else set(event_ids)
    if not ids:
        raise ValueError("缺少任务对应的流水号")
    seen = merge(records)
    if ids - seen.keys():
        raise ValueError("账单不全")
    return total(seen[e] for e in sorted(ids))


if __name__ == "__main__":
    first, second = rows[1:], rows[:2]  # 重叠的 C
    overlap = first + second
    unique = merge(overlap).values()
    print("四行相加", total(rows))
    print("仅看时间", total(r for r in rows if "14:02:17" <= r.at <= "14:02:20"))
    print("未去重的候选", total(candidates(overlap)))
    print("去重后的候选", total(candidates(unique)))
    other = rows[1]._replace(event="E")  # 同秒、同金额的另一笔
    mixed = rows + [other]
    print("并发时的候选", total(candidates(mixed)))
    print("另有完整映射", confirmed(mixed, {"A", "C"}))
