#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, k: int, arr) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(48001)

    # 01: sample 1
    write_case(1, 3, [1, 3, -1, -3, 5, 3, 6, 7])
    # 02: sample 2
    write_case(2, 4, [1, 2, 3, 4, 2, 3])
    # 03: INT_MAX / INT_MIN overflow test
    write_case(3, 2, [2147483647, 2147483647, -2147483648, -2147483648, 2147483647, -2147483648, 0, -1, 1])
    # 04: k=1
    write_case(4, 1, [-10, 0, 5, 2147483647, -2147483648])
    # 05: all equal & zero mean (-1 + 1)
    write_case(5, 4, [-1, 1, -1, 1, 0, 0, 0, 0, -2, 2, -2, 2])
    # 06: strictly descending even k
    write_case(6, 6, [100 - i * 3 for i in range(60)])
    # 07: high duplicates across lo/hi boundary
    write_case(7, 8, [rng.choice([-5, 0, 0, 0, 5]) for _ in range(100)])
    # 08: n=5000, k=501 (odd)
    write_case(8, 501, [rng.randint(-100000, 100000) for _ in range(5000)])
    # 09: n=10000, k=1000 (even)
    write_case(9, 1000, [rng.randint(-500000, 500000) for _ in range(10000)])
    # 10: n=15000, k=3000 (even, input ~130KB, output ~110KB)
    write_case(10, 3000, [rng.randint(-10**7, 10**7) for _ in range(15000)])


if __name__ == "__main__":
    main()
