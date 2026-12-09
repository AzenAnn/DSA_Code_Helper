#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, a, u) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(a)} {len(u)}\n")
        f.write(" ".join(map(str, a)) + "\n")
        f.write(" ".join(map(str, u)) + "\n")


def main() -> None:
    rng = random.Random(180101)

    # 01: sample
    write_case(1, [3, 1, -4, 2, 8, -1000, 2], [1, 2, 6, 6])
    # 02: m=1, n=1
    write_case(2, [-2000000000], [1])
    # 03: all GET at end
    a3 = [rng.randint(-50, 50) for _ in range(30)]
    write_case(3, a3, [30] * 30)
    # 04: u_j = j
    a4 = [rng.randint(-1000, 1000) for _ in range(50)]
    write_case(4, a4, list(range(1, 51)))
    # 05: duplicates & ±2e9
    a5 = [-2000000000, 2000000000, 0, -2000000000, 0, 2000000000, 5, 5, -5, -5] * 3
    u5 = sorted(max(j + 1, rng.randint(j + 1, len(a5))) for j in range(25))
    write_case(5, a5, u5)
    # 06: strictly descending
    a6 = [1000 - i * 7 for i in range(200)]
    u6 = sorted(max(j + 1, rng.randint(j + 1, 200)) for j in range(150))
    write_case(6, a6, u6)
    # 07: strictly ascending
    a7 = [-1000 + i * 7 for i in range(200)]
    u7 = sorted(max(j + 1, rng.randint(j + 1, 200)) for j in range(150))
    write_case(7, a7, u7)
    # 08: m=4000, n=3000
    a8 = [rng.randint(-10**7, 10**7) for _ in range(4000)]
    u8 = sorted(rng.randint(1, 4000) for _ in range(3000))
    for j in range(len(u8)):
        if u8[j] < j + 1:
            u8[j] = j + 1
    write_case(8, a8, u8)
    # 09: high dup m=8000, n=6000
    a9 = [rng.randint(-50, 50) for _ in range(8000)]
    u9 = sorted(rng.randint(1, 8000) for _ in range(6000))
    for j in range(len(u9)):
        if u9[j] < j + 1:
            u9[j] = j + 1
    write_case(9, a9, u9)
    # 10: large m=12000, n=10000
    a10 = [rng.randint(-2000000000, 2000000000) for _ in range(12000)]
    u10 = sorted(rng.randint(1, 12000) for _ in range(10000))
    for j in range(len(u10)):
        if u10[j] < j + 1:
            u10[j] = j + 1
    write_case(10, a10, u10)


if __name__ == "__main__":
    main()
