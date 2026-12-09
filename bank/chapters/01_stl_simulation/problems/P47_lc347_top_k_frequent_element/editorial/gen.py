#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, n: int, k: int, arr) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(34701)

    # 01: classic
    write_case(1, 6, 2, [1, 1, 1, 2, 2, 3])
    # 02: negative & tie
    write_case(2, 7, 3, [4, -1, 2, -1, 2, 4, 9])
    # 03: n=1, k=1
    write_case(3, 1, 1, [-1000000000])
    # 04: all same
    write_case(4, 25, 1, [42] * 25)
    # 05: all distinct, k=n
    arr5 = [10, -5, 0, 7, -100, 3, 2, 99, -1, 5]
    write_case(5, len(arr5), len(arr5), arr5)
    # 06: extreme ints & ties
    arr6 = [-10**9, 10**9, 0, -10**9, 10**9, 0, -999999999, 999999999, -999999999, 999999999, 5]
    rng.shuffle(arr6)
    write_case(6, len(arr6), 4, arr6)
    # 07: k=1 with many tied max freq
    arr7 = []
    for v in [100, -50, 0, -500, 20]:
        arr7.extend([v] * 10)
    arr7.extend([1, 2, 3, 4, 5])
    rng.shuffle(arr7)
    write_case(7, len(arr7), 1, arr7)
    # 08: n=5000 Zipf-like
    arr8 = []
    for i in range(1, 401):
        c = max(1, 60 // (i ** 0.7))
        arr8.extend([i * 13 - 2500] * int(c))
    while len(arr8) < 5000:
        arr8.append(rng.randint(-100000, 100000))
    arr8 = arr8[:5000]
    rng.shuffle(arr8)
    write_case(8, len(arr8), 100, arr8)
    # 09: n=12000 many ties
    arr9 = []
    for v in range(-1500, 1500):
        arr9.extend([v] * 4)
    rng.shuffle(arr9)
    write_case(9, len(arr9), 500, arr9)
    # 10: n=18000 large
    pool = [rng.randint(-10**9, 10**9) for _ in range(3000)]
    arr10 = [rng.choice(pool) for _ in range(18000)]
    write_case(10, len(arr10), 1000, arr10)


if __name__ == "__main__":
    main()
