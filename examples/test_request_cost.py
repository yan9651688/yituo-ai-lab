"""运行 python3 -B -m unittest discover -s examples -p test_request_cost.py 。"""
from decimal import Decimal
import unittest

from request_cost import rows, merge, candidates, confirmed, total


class RequestCostTest(unittest.TestCase):
    def test_base(self):
        self.assertEqual(total(rows), Decimal("0.069"))
        in_time = [r for r in rows if "14:02:17" <= r.at <= "14:02:20"]
        self.assertEqual(total(in_time), Decimal("0.035"))
        self.assertEqual(total(candidates(rows)), Decimal("0.020"))

    def test_overlap(self):
        both = rows[1:] + rows[:2]
        self.assertEqual(total(candidates(both)), Decimal("0.028"))
        self.assertEqual(total(candidates(merge(both).values())), Decimal("0.020"))
        self.assertEqual(confirmed(both, ["A", "C", "A"]), Decimal("0.020"))

    def test_conflict(self):
        for extra in [rows[1]._replace(cost="0.009"), rows[1]._replace(key="其他")]:
            with self.assertRaisesRegex(ValueError, "冲突"):
                confirmed(rows + [extra], {"A", "C"})

    def test_parallel(self):
        mixed = rows + [rows[1]._replace(event="E")]
        self.assertEqual(total(candidates(merge(mixed).values())), Decimal("0.028"))
        self.assertEqual(confirmed(mixed, {"A", "C"}), Decimal("0.020"))

    def test_side_model(self):
        more = rows + [rows[1]._replace(event="F", model="另一个模型")]
        self.assertEqual(total(candidates(more)), Decimal("0.020"))
        self.assertEqual(confirmed(more, {"A", "C", "F"}), Decimal("0.028"))

    def test_unknown(self):
        with self.assertRaisesRegex(ValueError, "缺少流水号"):
            merge([rows[1]._replace(event=" ")])
        with self.assertRaisesRegex(ValueError, "账单不全"):
            confirmed(rows, {"A", "C", "E"})
        for ids in (None, set(), [], iter([])):
            with self.assertRaisesRegex(ValueError, "缺少任务"):
                confirmed(rows, ids)

    def test_not_an_id_collection(self):
        with self.assertRaisesRegex(ValueError, "集合"):
            confirmed(rows, "AC")

    def test_invalid(self):
        for invalid in ("-0.001", "Infinity", "NaN"):
            with self.assertRaisesRegex(ValueError, "最终消费"):
                total([rows[1]._replace(cost=invalid)])

    def test_edges(self):
        self.assertEqual(candidates([rows[1]._replace(at="14:02:16")]), [])
        self.assertEqual(len(candidates([rows[1]._replace(at="14:02:20")])), 1)


if __name__ == "__main__":
    unittest.main()
