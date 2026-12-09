#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, nums: list[int]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        if not nums:
            f.write("0\n")
        else:
            f.write(f"{len(nums)}\n" + " ".join(map(str, nums)) + "\n")


def main() -> None:
    rng = random.Random(20260651)

    # 01, 02: samples
    write_case(1, [-10, -3, 0, 5, 9])
    write_case(2, [1, 3])
    # 03: empty
    write_case(3, [])
    # 04: single element
    write_case(4, [-1000000000])
    # 05: n=15 (2^4 - 1, height=4)
    write_case(5, list(range(1, 16)))
    # 06: n=16 (2^4, height=5)
    write_case(6, list(range(-8, 8)))
    # 07: +-10^9 extreme values n=500
    a7 = sorted(rng.sample(range(-999999999, 999999999), 498))
    write_case(7, [-1000000000] + a7 + [1000000000])
    # 08: n=4095 (2^12 - 1)
    write_case(8, sorted(rng.sample(range(-100000, 100000), 4095)))
    # 09: n=10000
    write_case(9, sorted(rng.sample(range(-500000, 500000), 10000)))
    # 10: n=20000 (keep numbers compact so file <= 200 KB: ~145 KB)
    write_case(10, sorted(rng.sample(range(-99999, 99999), 20000)))


if __name__ == "__main__":
    main()
