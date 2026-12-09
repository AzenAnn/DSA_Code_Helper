#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, k: int, ws: list[int]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [f"{len(ws)} {k}"] + [str(w) for w in ws]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    rng = random.Random(20260647)

    # 01, 02: samples
    write_case(1, 2, [1, 1, 2, 2])
    write_case(2, 3, [2, 3, 4, 4, 5, 7])

    # 03: n=2, k=9
    write_case(3, 9, [100000000000, 99999999999])

    # 04: all equal weights n=16, k=2 -> depth should be 4
    write_case(4, 2, [5] * 16)

    # 05: Fibonacci-like weights k=2 (forces deep tree, up to ~10^11)
    fib = [1, 1]
    while len(fib) < 52:
        fib.append(fib[-1] + fib[-2])
    write_case(5, 2, fib)

    # 06: k=5 needing padding ((30-1)%4 = 1 -> pad 3)
    ws6 = [rng.randint(1, 50) for _ in range(30)]
    write_case(6, 5, ws6)

    # 07: huge 10^11 weights, n=1000, k=4
    ws7 = [rng.randint(10**10, 10**11) for _ in range(1000)]
    write_case(7, 4, ws7)

    # 08: medium random n=4000, k=3
    ws8 = [rng.randint(1, 10**9) for _ in range(4000)]
    write_case(8, 3, ws8)

    # 09: high tie density n=8000, k=7
    ws9 = [rng.choice([1, 2, 3, 5, 8, 13, 21, 34, 55, 89]) * 100000 for _ in range(8000)]
    write_case(9, 7, ws9)

    # 10: large random n=12000, k=9
    ws10 = [rng.randint(1, 10**11) for _ in range(12000)]
    write_case(10, 9, ws10)


if __name__ == "__main__":
    main()
