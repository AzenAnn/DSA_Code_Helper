#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, groups) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(groups)}\n")
        for arr in groups:
            f.write(f"{len(arr)}\n")
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(430501)

    # 01: sample
    write_case(1, [[1, 2, 18, 3, 3, 19, 2, 3, 6, 5, 4], [1, 2, 3, 4, 5, 6]])
    # 02: INT_MIN / INT_MAX / negatives
    write_case(2, [
        [-2147483648, 2147483647, 0, -1, -2147483648, 0, 2147483647, -1, 1],
        [-5, -5, -100, 100, -100, -5],
    ])
    # 03: n=1 and all identical
    write_case(3, [[0], [7] * 30, [-999] * 15])
    # 04: strictly descending distinct (catches sorting!)
    write_case(4, [[50 - i for i in range(50)]])
    # 05: overlapping numbers across groups (catches not clearing set!)
    write_case(5, [[1, 2, 3, 2, 1], [3, 2, 1, 3, 2], [2, 3, 1, 4, 1]])
    # 06: palindrome repeats
    half = [rng.randint(-1000, 1000) for _ in range(40)]
    write_case(6, [half + list(reversed(half))])
    # 07: T=50 small groups
    groups7 = [[rng.randint(-30, 30) for _ in range(rng.randint(10, 40))] for _ in range(50)]
    write_case(7, groups7)
    # 08: high duplicate rate
    groups8 = [[rng.randint(-100, 100) for _ in range(1600)] for _ in range(5)]
    write_case(8, groups8)
    # 09: low duplicate rate, wide range
    groups9 = [[rng.randint(-2147483648, 2147483647) for _ in range(3750)] for _ in range(4)]
    write_case(9, groups9)
    # 10: large T=5, sum=18000
    groups10 = []
    for g in range(5):
        pool = [rng.randint(-10**9, 10**9) for _ in range(1200)]
        groups10.append([rng.choice(pool) for _ in range(3600)])
    write_case(10, groups10)


if __name__ == "__main__":
    main()
