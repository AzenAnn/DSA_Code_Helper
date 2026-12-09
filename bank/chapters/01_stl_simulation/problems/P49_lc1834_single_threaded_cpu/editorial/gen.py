#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, tasks) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(tasks)}\n")
        for enq, dur in tasks:
            f.write(f"{enq} {dur}\n")


def main() -> None:
    rng = random.Random(183401)

    # 01: sample
    write_case(1, [(1, 2), (2, 4), (3, 2), (4, 1)])
    # 02: simultaneous + ties
    write_case(2, [(7, 10), (7, 12), (7, 5), (7, 4), (7, 2), (7, 5), (7, 2)])
    # 03: n=1
    write_case(3, [(10**9, 10**9)])
    # 04: idle gaps
    write_case(4, [(10, 3), (100, 5), (102, 2), (500, 1), (1000, 10), (1005, 1)])
    # 05: reverse input order
    write_case(5, [(100 - i * 3, (i % 7) + 1) for i in range(30)])
    # 06: 64-bit overflow test
    tasks6 = [(10**9 - i * 1000, 10**9 - (i % 5) * 10) for i in range(20)]
    tasks6.append((5 * 10**8, 10**9))
    tasks6.append((9 * 10**8, 1))
    write_case(6, tasks6)
    # 07: all arrive at t=5
    tasks7 = [(5, rng.randint(1, 20)) for _ in range(100)]
    write_case(7, tasks7)
    # 08: n=2000 bursty + idle
    tasks8 = []
    t = 1
    for _ in range(20):
        for _ in range(100):
            tasks8.append((t + rng.randint(0, 50), rng.randint(1, 30)))
        t += 5000
    rng.shuffle(tasks8)
    write_case(8, tasks8)
    # 09: n=5000 many ties in duration
    tasks9 = [(rng.randint(1, 20000), rng.randint(1, 10)) for _ in range(5000)]
    write_case(9, tasks9)
    # 10: n=10000 large
    tasks10 = [(rng.randint(1, 10**7), rng.randint(1, 5000)) for _ in range(10000)]
    write_case(10, tasks10)


if __name__ == "__main__":
    main()
