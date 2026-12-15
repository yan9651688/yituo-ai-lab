import unittest
from decimal import Decimal
from cache_cost import estimate, sample


class CacheCostTest(unittest.TestCase):
    def test_reference_cases(self):
        for args, price in [
            ((10000, 0, 0), "0.048"),
            ((0, 10000, 0), "0.186"),
            ((0, 0, 10000), "0.276"),
            ((6000, 3000, 1000), "0.1122"),
        ]:
            with self.subTest(args=args):
                actual = estimate(sample(*args))
                self.assertEqual(actual, (10500, 500, Decimal(price)))

    def test_all_slider_positions(self):
        for output in range(0, 4001, 50):
            for five, hour, extra in [(10000, 0, 138000), (0, 10000, 228000)]:
                a = estimate(sample(10000, 0, 0, output)).credits
                b = estimate(sample(0, five, hour, output)).credits
                self.assertEqual(a * 10**6, 18000 + output * 60)
                self.assertEqual((b - a) * 10**6, extra)

    def test_no_cache(self):
        case = sample(0, 0, 0)
        del case["cache_creation"]
        self.assertEqual(estimate(case), (500, 500, Decimal("0.036")))
        case["cache_creation"] = None
        self.assertEqual(estimate(case).credits, Decimal("0.036"))
        case["input_tokens"] = case["output_tokens"] = 0
        self.assertEqual(estimate(case), (0, 0, Decimal(0)))

    def test_single_token(self):
        self.assertEqual(estimate(sample(1, 0, 0, 0)).credits, Decimal("0.0060012"))

    def test_inconsistent(self):
        for n in [0, 3999, 4001]:
            case = sample(6000, 3000, 1000)
            case["cache_creation_input_tokens"] = n
            with self.assertRaises(ValueError):
                estimate(case)

    def test_missing(self):
        for field in sample(6000, 3000, 1000):
            case = sample(6000, 3000, 1000)
            del case[field]
            with self.assertRaises(ValueError):
                estimate(case)
        for detail in [None, {}, [], 4000, {"ephemeral_5m_input_tokens": 4000}]:
            case = sample(0, 4000, 0)
            case["cache_creation"] = detail
            with self.assertRaises(ValueError):
                estimate(case)

    def test_invalid(self):
        for bad in [True, False, -1, "5", None, 1.1, 5.0]:
            for field in ["input_tokens", "cache_read_input_tokens", "output_tokens",
                          "cache_creation_input_tokens", "ephemeral_1h_input_tokens",
                          "ephemeral_5m_input_tokens"]:
                case = sample(0, 1, 10)
                row = case if field in case else case["cache_creation"]
                row[field] = bad
                with self.assertRaises(ValueError):
                    estimate(case)


if __name__ == "__main__":
    unittest.main()
