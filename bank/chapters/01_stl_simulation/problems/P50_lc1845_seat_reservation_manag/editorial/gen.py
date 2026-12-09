#!/usr/bin/env python3
import heapq
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, n: int, ops) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {len(ops)}\n")
        for op in ops:
            f.write(op + "\n")


def gen_random_ops(rng: random.Random, n: int, q: int, unreserve_prob: float):
    next_seat = 1
    freed = []
    reserved = []
    reserved_pos = {}
    ops = []
    for _ in range(q):
        can_res = bool(freed) or next_seat <= n
        can_unres = bool(reserved)
        if can_unres and (not can_res or rng.random() < unreserve_prob):
            idx = rng.randrange(len(reserved))
            seat = reserved[idx]
            last = reserved.pop()
            if idx < len(reserved):
                reserved[idx] = last
            ops.append(f"unreserve {seat}")
            heapq.heappush(freed, seat)
        else:
            if freed:
                seat = heapq.heappop(freed)
            else:
                seat = next_seat
                next_seat += 1
            reserved.append(seat)
            ops.append("reserve")
    return ops


def main() -> None:
    rng = random.Random(184501)

    # 01: sample
    write_case(1, 5, ["reserve", "reserve", "unreserve 2", "reserve", "reserve", "reserve", "unreserve 5"])
    # 02: n=1 repeated
    ops2 = []
    for _ in range(10):
        ops2.append("reserve")
        ops2.append("unreserve 1")
    ops2.append("reserve")
    write_case(2, 1, ops2)
    # 03: pure reserve
    write_case(3, 50, ["reserve"] * 50)
    # 04: huge n, few ops
    write_case(4, 100000, ["reserve", "reserve", "reserve", "unreserve 1", "reserve", "unreserve 2", "reserve"])
    # 05: reverse unreserve
    ops5 = ["reserve"] * 20 + [f"unreserve {x}" for x in range(20, 0, -2)] + ["reserve"] * 10
    write_case(5, 30, ops5)
    # 06: full then release one
    ops6 = ["reserve"] * 10 + ["unreserve 7", "reserve", "unreserve 1", "unreserve 10", "reserve", "reserve"]
    write_case(6, 10, ops6)
    # 07: alternating min & max release
    ops7 = ["reserve"] * 100
    for i in range(1, 26):
        ops7.append(f"unreserve {i}")
        ops7.append(f"unreserve {101 - i}")
        ops7.append("reserve")
    write_case(7, 200, ops7)
    # 08: n=2000, q=4000
    write_case(8, 2000, gen_random_ops(rng, 2000, 4000, 0.42))
    # 09: hot low seats n=50000, q=10000
    ops9 = ["reserve"] * 2000
    for _ in range(4000):
        x = rng.randint(1, 200)
        ops9.append(f"unreserve {x}")
        ops9.append("reserve")
    write_case(9, 50000, ops9)
    # 10: large n=100000, q=15000
    write_case(10, 100000, gen_random_ops(rng, 100000, 15000, 0.35))


if __name__ == "__main__":
    main()
