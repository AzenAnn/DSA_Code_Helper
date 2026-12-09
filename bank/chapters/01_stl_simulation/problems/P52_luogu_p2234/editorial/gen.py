#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, arr) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        for x in arr:
            f.write(f"{x}\n")


def main() -> None:
    rng = random.Random(223401)

    # 01: sample
    write_case(1, [5, 1, 2, 5, 4, 6])
    # 02: negatives & 0
    write_case(2, [0, -10, 10, -5, 5, -10, 0, -1000000, 1000000])
    # 03: n=1
    write_case(3, [123456])
    # 04: strictly increasing (only predecessor)
    write_case(4, [i * 17 for i in range(200)])
    # 05: strictly decreasing (only successor)
    write_case(5, [1000000 - i * 31 for i in range(200)])
    # 06: large fluctuations
    arr6 = [1000000]
    for i in range(1, 3000):
        arr6.append(-1000000 + i * 300 if i % 2 == 1 else 1000000 - i * 300)
    write_case(6, arr6)
    # 07: alternating narrowing
    arr7 = [0]
    for i in range(1, 1000):
        arr7.append(1000000 - i * 500 if i % 2 == 1 else -1000000 + i * 500)
    write_case(7, arr7)
    # 08: n=5000 random
    arr8 = [rng.randint(0, 1000000)] + [rng.randint(-1000000, 1000000) for _ in range(4999)]
    write_case(8, arr8)
    # 09: n=15000 dense duplicates
    arr9 = [500] + [rng.randint(-2000, 2000) for _ in range(14999)]
    write_case(9, arr9)
    # 10: n=25000 full range
    arr10 = [rng.randint(0, 1000000)] + [rng.randint(-1000000, 1000000) for _ in range(24999)]
    write_case(10, arr10)


if __name__ == "__main__":
    main()
