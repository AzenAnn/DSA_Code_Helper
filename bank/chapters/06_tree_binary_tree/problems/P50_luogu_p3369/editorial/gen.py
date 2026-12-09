#!/usr/bin/env python3
import bisect
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, ops: list[tuple[int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [str(len(ops))] + [f"{op} {x}" for op, x in ops]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def gen_valid_ops(rng: random.Random, n: int, lo: int, hi: int, ins_p: float = 0.45, del_p: float = 0.2) -> list[tuple[int, int]]:
    # Maintain a sorted list in Python (O(n^2) worst case, very fast for n<=15000 via bisect)
    arr: list[int] = []
    ops: list[tuple[int, int]] = []
    for _ in range(n):
        sz = len(arr)
        r = rng.random()
        if sz == 0 or r < ins_p:
            x = rng.randint(lo, hi)
            bisect.insort(arr, x)
            ops.append((1, x))
        elif r < ins_p + del_p:
            pos = rng.randrange(sz)
            x = arr.pop(pos)
            ops.append((2, x))
        else:
            # Query: 3, 4, 5, 6
            choices = [3, 4]
            if arr[0] < hi:
                choices.append(5)
            if arr[-1] > lo:
                choices.append(6)
            opt = rng.choice(choices)
            if opt == 3:
                x = rng.choice(arr) + rng.choice([-1, 0, 1]) if rng.random() < 0.7 else rng.randint(lo, hi)
                x = max(lo, min(hi, x))
                ops.append((3, x))
            elif opt == 4:
                k = rng.randint(1, sz)
                ops.append((4, k))
            elif opt == 5:
                # Need strictly smaller element in arr => x > arr[0]
                if rng.random() < 0.7 and sz >= 2:
                    idx = rng.randint(1, sz - 1)
                    x = arr[idx] if arr[idx] > arr[0] else arr[0] + 1
                else:
                    x = rng.randint(arr[0] + 1, max(arr[0] + 1, min(hi, arr[-1] + 5)))
                ops.append((5, x))
            else:
                # opt == 6: need strictly larger element in arr => x < arr[-1]
                if rng.random() < 0.7 and sz >= 2:
                    idx = rng.randint(0, sz - 2)
                    x = arr[idx] if arr[idx] < arr[-1] else arr[-1] - 1
                else:
                    x = rng.randint(min(arr[-1] - 1, max(lo, arr[0] - 5)), arr[-1] - 1)
                ops.append((6, x))
    return ops


def main() -> None:
    rng = random.Random(20260650)

    # 01: sample
    write_case(1, [
        (1, 106465), (4, 1), (1, 317721), (1, 460929), (1, 644985),
        (1, 84185), (1, 89851), (6, 81968), (1, 492737), (5, 493598),
    ])

    # 02: insert, empty completely, re-insert
    write_case(2, [
        (1, 10), (1, 20), (1, 30),
        (2, 20), (2, 10), (2, 30),
        (3, 5),
        (1, -5), (1, 15), (1, 5),
        (4, 2), (5, 5), (6, 5), (3, 15),
    ])

    # 03: heavy duplicates with partial and full deletion
    ops3 = []
    for x in [10, 10, 10, 20, 20, 30, 30, 30, 30]:
        ops3.append((1, x))
    ops3.extend([(3, 20), (4, 4), (4, 5), (5, 20), (6, 20)])
    ops3.extend([(2, 20), (3, 30), (4, 4), (2, 20), (5, 30), (6, 10), (4, 4)])
    ops3.extend([(2, 10), (2, 10), (2, 10), (4, 1), (3, 30)])
    write_case(3, ops3)

    # 04: negative & +-10^7 bounds
    write_case(4, [
        (1, -10000000), (1, 10000000), (1, 0), (1, -9999999), (1, 9999999),
        (3, -10000000), (3, 10000000), (4, 1), (4, 5),
        (5, 10000000), (6, -10000000), (2, 0), (5, 1), (6, -1),
    ])

    # 05: explicit LL, RR, LR, RL rotations + degree-2 deletions
    ops5 = []
    for x in [30, 20, 10, 40, 50, 25, 22, 35, 38, 15, 18, 5, 1, 60, 55]:
        ops5.append((1, x))
    for k in range(1, 16):
        ops5.append((4, k))
    for x in [30, 20, 40, 25]:
        ops5.append((2, x))
        ops5.append((3, x))
    ops5.extend([(5, 38), (6, 18), (4, 1), (4, 11)])
    write_case(5, ops5)

    # 06: ascending insert + delete n=2000
    ops6 = []
    for i in range(1, 1001):
        ops6.append((1, i * 10))
    for i in range(1, 501):
        ops6.append((2, i * 20))
    for i in range(1, 501):
        op = [3, 4, 5, 6][i % 4]
        if op == 4:
            ops6.append((4, (i * 7) % 500 + 1))
        elif op == 5:
            ops6.append((5, 5000))
        elif op == 6:
            ops6.append((6, 5000))
        else:
            ops6.append((3, i * 15))
    write_case(6, ops6)

    # 07: descending insert + queries n=3000
    ops7 = []
    for i in range(1500, 0, -1):
        ops7.append((1, i * 5 - 3000))
    for i in range(1, 1501):
        if i % 5 == 0:
            ops7.append((2, (i // 5) * 15 - 3000))
        elif i % 4 == 1:
            ops7.append((3, rng.randint(-3000, 5000)))
        elif i % 4 == 2:
            cur_sz = 1500 - i // 5
            ops7.append((4, rng.randint(1, cur_sz)))
        elif i % 4 == 3:
            ops7.append((5, 4500))
        else:
            ops7.append((6, -2995))
    write_case(7, ops7)

    # 08: medium random n=6000
    write_case(8, gen_valid_ops(rng, 6000, -100000, 100000, 0.45, 0.20))

    # 09: high duplicate density n=10000
    write_case(9, gen_valid_ops(rng, 10000, -80, 80, 0.48, 0.22))

    # 10: large stress test n=15000
    write_case(10, gen_valid_ops(rng, 15000, -10000000, 10000000, 0.45, 0.20))


if __name__ == "__main__":
    main()
