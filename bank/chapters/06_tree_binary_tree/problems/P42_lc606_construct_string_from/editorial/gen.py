#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, nodes: list[tuple[int, int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [str(len(nodes))] + [f"{v} {l} {r}" for v, l, r in nodes]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def gen_random_tree(rng: random.Random, n: int, left_bias: float = 0.5) -> list[tuple[int, int, int]]:
    val = [rng.randint(-1000, 1000) for _ in range(n + 1)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    avail = [1]  # nodes with at least one free slot
    for u in range(2, n + 1):
        p = rng.choice(avail)
        if lc[p] == 0 and rc[p] == 0:
            if rng.random() < left_bias:
                lc[p] = u
            else:
                rc[p] = u
        elif lc[p] == 0:
            lc[p] = u
            avail.remove(p)
        else:
            rc[p] = u
            avail.remove(p)
        avail.append(u)
    return [(val[i], lc[i], rc[i]) for i in range(1, n + 1)]


def gen_random_tree_fast(rng: random.Random, n: int, left_bias: float = 0.5) -> list[tuple[int, int, int]]:
    val = [rng.randint(-1000, 1000) for _ in range(n + 1)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    # O(n) swap-remove from available slots
    avail = [1]
    for u in range(2, n + 1):
        pos = rng.randrange(len(avail))
        p = avail[pos]
        if lc[p] == 0 and rc[p] == 0:
            if rng.random() < left_bias:
                lc[p] = u
            else:
                rc[p] = u
        elif lc[p] == 0:
            lc[p] = u
            avail[pos] = avail[-1]
            avail.pop()
        else:
            rc[p] = u
            avail[pos] = avail[-1]
            avail.pop()
        avail.append(u)
    return [(val[i], lc[i], rc[i]) for i in range(1, n + 1)]


def main() -> None:
    rng = random.Random(20260642)

    # 01, 02: samples
    write_case(1, [(1, 2, 3), (2, 4, 0), (3, 0, 0), (4, 0, 0)])
    write_case(2, [(1, 2, 3), (2, 0, 4), (3, 0, 0), (4, 0, 0)])
    # 03: single node negative
    write_case(3, [(-1000, 0, 0)])

    # 04: complete binary tree n=15
    nodes4 = []
    for i in range(1, 16):
        l = 2 * i if 2 * i <= 15 else 0
        r = 2 * i + 1 if 2 * i + 1 <= 15 else 0
        nodes4.append((i - 8, l, r))
    write_case(4, nodes4)

    # 05: left chain n=500
    write_case(5, [(i - 250, i + 1 if i < 500 else 0, 0) for i in range(1, 501)])

    # 06: right chain n=500
    write_case(6, [(i - 250, 0, i + 1 if i < 500 else 0) for i in range(1, 501)])

    # 07: zigzag chain n=1000
    nodes7 = []
    for i in range(1, 1001):
        nxt = i + 1 if i < 1000 else 0
        if i % 2 == 1:
            nodes7.append((rng.randint(-1000, 1000), nxt, 0))
        else:
            nodes7.append((rng.randint(-1000, 1000), 0, nxt))
    write_case(7, nodes7)

    # 08: random n=3000
    write_case(8, gen_random_tree_fast(rng, 3000, 0.5))
    # 09: biased random n=6000
    write_case(9, gen_random_tree_fast(rng, 6000, 0.25))
    # 10: large random n=10000
    write_case(10, gen_random_tree_fast(rng, 10000, 0.5))


if __name__ == "__main__":
    main()
