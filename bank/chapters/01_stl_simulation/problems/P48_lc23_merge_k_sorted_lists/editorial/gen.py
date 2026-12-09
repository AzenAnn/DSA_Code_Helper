#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, lists) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(lists)}\n")
        for arr in lists:
            if arr:
                f.write(f"{len(arr)} " + " ".join(map(str, arr)) + "\n")
            else:
                f.write("0\n")


def main() -> None:
    rng = random.Random(23001)

    # 01
    write_case(1, [[1, 4, 5], [1, 3, 4], [2, 6]])
    # 02: all empty
    write_case(2, [[], [], []])
    # 03: k=0
    write_case(3, [])
    # 04: mixed empty + negatives
    write_case(4, [[], [-10, -5, 0, 7], [], [-10, -2, 3], [0, 0, 1], []])
    # 05: k=1
    write_case(5, [[-100, -1, 0, 5, 5, 99]])
    # 06: duplicates & extremes
    write_case(6, [
        [-10**9, -10**9, 0, 10**9],
        [-10**9, 0, 0, 10**9, 10**9],
        [-5, -5, -5, 5, 5],
    ])
    # 07: skewed lengths
    long_list = sorted(rng.randint(-10000, 10000) for _ in range(1000))
    shorts = [[rng.randint(-10000, 10000)] for _ in range(500)]
    write_case(7, [long_list] + shorts)
    # 08: high k=5000 singletons (kills O(kN) sequential merge!)
    lists8 = [[rng.randint(-10**6, 10**6)] for _ in range(5000)]
    write_case(8, lists8)
    # 09: k=200, N=12000
    lists9 = []
    for _ in range(200):
        arr = sorted(rng.randint(-10**7, 10**7) for _ in range(60))
        lists9.append(arr)
    write_case(9, lists9)
    # 10: k=1000, N=18000
    lists10 = []
    for i in range(1000):
        m = 18 if i % 10 != 0 else 0
        arr = sorted(rng.randint(-10**9, 10**9) for _ in range(m))
        lists10.append(arr)
    # top up to ~18000
    lists10[0] = sorted(rng.randint(-10**9, 10**9) for _ in range(1800))
    write_case(10, lists10)


if __name__ == "__main__":
    main()
