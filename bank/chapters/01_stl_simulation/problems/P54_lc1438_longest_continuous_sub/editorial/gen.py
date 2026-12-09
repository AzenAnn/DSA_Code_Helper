#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, limit: int, arr) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {limit}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(143801)

    # 01
    write_case(1, 4, [8, 2, 4, 7])
    # 02
    write_case(2, 5, [10, 1, 2, 4, 7, 2])
    # 03: limit = 0
    write_case(3, 0, [4, 2, 2, 2, 4, 4, 2, 2, 2, 2, 5])
    # 04: n=1 and huge limit
    write_case(4, 10**9, [10**9])
    # 05: answer = 1
    write_case(5, 3, [1, 10, 2, 20, 3, 30, 4, 40, 5, 50])
    # 06: dense duplicates specifically catching ms.erase(val)
    arr6 = [5, 5, 5, 10, 5, 5, 5, 5, 1, 5, 5, 6, 5, 5, 12, 5, 5, 5, 5, 5, 6, 6]
    write_case(6, 1, arr6)
    # 07: extreme values 1..10^9
    write_case(7, 999999998, [1, 10**9, 2, 10**9, 500000000, 999999999, 2, 999999999, 10**9])
    # 08: n=5000 random walk
    arr8 = [50000]
    for _ in range(4999):
        nxt = max(1, min(10**9, arr8[-1] + rng.randint(-20, 20)))
        arr8.append(nxt)
    write_case(8, 200, arr8)
    # 09: n=12000 plateaus + spikes
    arr9 = []
    for seg in range(40):
        base = rng.randint(1000, 500000)
        for _ in range(300):
            arr9.append(base + rng.randint(0, 15))
    write_case(9, 15, arr9)
    # 10: n=20000 large random walk
    arr10 = [1000000]
    for _ in range(19999):
        nxt = max(1, min(10**9, arr10[-1] + rng.randint(-50, 50)))
        arr10.append(nxt)
    write_case(10, 800, arr10)


if __name__ == "__main__":
    main()
