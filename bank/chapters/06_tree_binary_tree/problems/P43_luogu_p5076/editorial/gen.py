#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, ops: list[tuple[int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [str(len(ops))] + [f"{op} {x}" for op, x in ops]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def gen_random_ops(rng: random.Random, q: int, val_lo: int, val_hi: int, ins_prob: float = 0.5) -> list[tuple[int, int]]:
    ops = []
    cnt = 0
    vals = []
    for _ in range(q):
        if cnt == 0 or rng.random() < ins_prob:
            x = rng.randint(val_lo, val_hi)
            ops.append((5, x))
            vals.append(x)
            cnt += 1
        else:
            op = rng.choice([1, 2, 3, 4])
            if op == 2:
                k = rng.randint(1, cnt)
                ops.append((2, k))
            else:
                if rng.random() < 0.6:
                    x = rng.choice(vals) + rng.choice([-1, 0, 1])
                else:
                    x = rng.randint(val_lo, val_hi)
                ops.append((op, x))
    return ops


def main() -> None:
    rng = random.Random(20260643)

    # 01: sample
    write_case(1, [(5, 1), (5, 3), (5, 5), (1, 3), (2, 2), (3, 3), (4, 3)])

    # 02: empty set & single element edge
    write_case(2, [
        (1, 0), (3, 0), (4, 0),
        (5, 100),
        (1, 99), (1, 100), (1, 101),
        (2, 1), (3, 100), (3, 101), (4, 100), (4, 99),
    ])

    # 03: heavy duplicates
    ops3 = []
    for _ in range(20):
        ops3.append((5, 10))
    for _ in range(15):
        ops3.append((5, 5))
    for _ in range(15):
        ops3.append((5, 20))
    for x in [4, 5, 6, 10, 11, 20, 21]:
        ops3.append((1, x))
        ops3.append((3, x))
        ops3.append((4, x))
    for k in [1, 15, 16, 35, 36, 50]:
        ops3.append((2, k))
    write_case(3, ops3)

    # 04: negative and +-10^9 bounds
    ops4 = [
        (5, -1000000000), (5, 1000000000), (5, 0), (5, -1), (5, 1),
        (3, -1000000000), (4, 1000000000),
        (3, 1000000000), (4, -1000000000),
        (1, -1000000000), (1, 1000000000), (2, 1), (2, 5),
    ]
    write_case(4, ops4)

    # 05: querying non-existent values
    ops5 = [(5, i * 10) for i in range(-50, 51)]
    rng.shuffle(ops5)
    for x in [-505, -500, -495, -5, 0, 5, 495, 500, 505]:
        ops5.extend([(1, x), (3, x), (4, x)])
    ops5.extend([(2, 1), (2, 51), (2, 101)])
    write_case(5, ops5)

    # 06: small random q=500
    write_case(6, gen_random_ops(rng, 500, -1000, 1000, 0.5))

    # 07: sorted ascending insertions + queries q=3000
    ops7 = []
    cnt7 = 0
    for i in range(1, 2001):
        ops7.append((5, i * 2))
        cnt7 += 1
        if i % 2 == 0:
            op = rng.choice([1, 2, 3, 4])
            if op == 2:
                ops7.append((2, rng.randint(1, cnt7)))
            else:
                ops7.append((op, rng.randint(0, 4005)))
    write_case(7, ops7)

    # 08: medium mixed q=5000
    write_case(8, gen_random_ops(rng, 5000, -1000000, 1000000, 0.5))

    # 09: high duplicate density q=8000
    write_case(9, gen_random_ops(rng, 8000, -100, 100, 0.55))

    # 10: large random q=10000
    write_case(10, gen_random_ops(rng, 10000, -1000000000, 1000000000, 0.5))


if __name__ == "__main__":
    main()
