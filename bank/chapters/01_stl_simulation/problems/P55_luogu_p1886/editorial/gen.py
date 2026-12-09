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
    rng = random.Random(188601)

    # 01: sample
    write_case(1, 3, [1, 3, -1, -3, 5, 3, 6, 7])
    # 02: k=1
    write_case(2, 1, [-5, 0, 12, -100, 7, 7, 3])
    # 03: k=n
    write_case(3, 10, [5, -9, 100, 42, -9, 100, 0, 3, -1, 8])
    # 04: strictly increasing
    write_case(4, 15, [i * 3 - 200 for i in range(200)])
    # 05: strictly decreasing
    write_case(5, 15, [500 - i * 4 for i in range(200)])
    # 06: all equal & duplicate extrema
    write_case(6, 4, [7, 7, 7, 7, 2, 7, 7, 9, 9, 2, 2, 9])
    # 07: extreme sawtooth
    write_case(7, 5, [10**9 if i % 2 == 0 else -10**9 for i in range(50)])
    # 08: n=4000, k=200
    write_case(8, 200, [rng.randint(-100000, 100000) for _ in range(4000)])
    # 09: n=8000, k=2000
    write_case(9, 2000, [rng.randint(-500000, 500000) for _ in range(8000)])
    # 10: n=12000, k=1000 (output size ~160KB <= 200KB)
    write_case(10, 1000, [rng.randint(-99999, 99999) for _ in range(12000)])


if __name__ == "__main__":
    main()
