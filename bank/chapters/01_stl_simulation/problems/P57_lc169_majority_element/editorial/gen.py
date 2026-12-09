#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, arr) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(16901)

    # 01
    write_case(1, [3, 2, 3])
    # 02
    write_case(2, [2, 2, 1, 1, 1, 2, 2])
    # 03: n=1 negative extreme
    write_case(3, [-1000000000])
    # 04: all same
    write_case(4, [0] * 30)
    # 05: front-loaded exact n//2 + 1
    write_case(5, [-7] * 51 + [i for i in range(1, 50)])
    # 06: back-loaded exact n//2 + 1
    write_case(6, [i for i in range(1, 50)] + [999999999] * 51)
    # 07: strict alternating
    arr7 = []
    for i in range(100):
        arr7.append(42)
        arr7.append(-i - 1)
    arr7.append(42)
    write_case(7, arr7)
    # 08: n=5000 scattered
    maj8 = -123456789
    arr8 = [maj8] * 2600 + [rng.randint(-10**9, 10**9) for _ in range(2400)]
    rng.shuffle(arr8)
    write_case(8, arr8)
    # 09: n=12000 exact 6001
    maj9 = 777777777
    arr9 = [maj9] * 6001 + [rng.randint(-100000, 100000) for _ in range(5999)]
    rng.shuffle(arr9)
    write_case(9, arr9)
    # 10: n=18000 large
    maj10 = -987654321
    arr10 = [maj10] * 9001 + [rng.randint(-10**9, 10**9) for _ in range(8999)]
    rng.shuffle(arr10)
    write_case(10, arr10)


if __name__ == "__main__":
    main()
