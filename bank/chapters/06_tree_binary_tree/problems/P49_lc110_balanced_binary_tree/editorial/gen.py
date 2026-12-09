#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, nodes: list[tuple[int, int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [str(len(nodes))] + [f"{v} {l} {r}" for v, l, r in nodes]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def build_fib_avl(h: int) -> list[tuple[int, int, int]]:
    # Minimal-node AVL tree of height h
    nodes: list[list[int]] = []

    def rec(cur_h: int) -> int:
        if cur_h <= 0:
            return 0
        idx = len(nodes) + 1
        nodes.append([idx, 0, 0])
        if cur_h == 1:
            return idx
        nodes[idx - 1][1] = rec(cur_h - 1)
        nodes[idx - 1][2] = rec(cur_h - 2)
        return idx

    rec(h)
    return [(v, l, r) for v, l, r in nodes]


def build_complete(n: int) -> list[tuple[int, int, int]]:
    out = []
    for i in range(1, n + 1):
        l = 2 * i if 2 * i <= n else 0
        r = 2 * i + 1 if 2 * i + 1 <= n else 0
        out.append((i, l, r))
    return out


def build_balanced_random(rng: random.Random, n: int) -> list[tuple[int, int, int]]:
    nodes: list[list[int]] = [[0, 0, 0] for _ in range(n + 1)]
    nxt = 1

    def rec(sz: int) -> int:
        nonlocal nxt
        if sz <= 0:
            return 0
        u = nxt
        nxt += 1
        nodes[u][0] = rng.randint(-100000, 100000)
        rem = sz - 1
        # Split roughly in half (always height-balanced when |lsz - rsz| <= 1, or even Fibonacci-ish)
        lsz = rem // 2
        rsz = rem - lsz
        if rng.random() < 0.5:
            lsz, rsz = rsz, lsz
        nodes[u][1] = rec(lsz)
        nodes[u][2] = rec(rsz)
        return u

    rec(n)
    return [(nodes[i][0], nodes[i][1], nodes[i][2]) for i in range(1, n + 1)]


def main() -> None:
    rng = random.Random(20260649)

    # 01, 02: samples
    write_case(1, [(3, 2, 3), (9, 0, 0), (20, 4, 5), (15, 0, 0), (7, 0, 0)])
    write_case(2, [(1, 2, 3), (2, 4, 5), (2, 0, 0), (3, 6, 7), (3, 0, 0), (4, 0, 0), (4, 0, 0)])
    # 03: empty tree
    write_case(3, [])

    # 04: trap - root left & right both height 3, but each child is unbalanced chain!
    # 1 -> (2, 3); 2 -> (4, 0); 4 -> (6, 0); 3 -> (0, 5); 5 -> (0, 7)
    write_case(4, [
        (1, 2, 3),
        (2, 4, 0),
        (3, 0, 5),
        (4, 6, 0),
        (5, 0, 7),
        (6, 0, 0),
        (7, 0, 0),
    ])

    # 05: 2 nodes
    write_case(5, [(10, 0, 2), (20, 0, 0)])

    # 06: Fibonacci AVL tree of height 12 (n = 376 nodes, every internal node |bf|=1 -> YES!)
    write_case(6, build_fib_avl(12))

    # 07: left chain n=3000 -> NO
    write_case(7, [(i, i + 1 if i < 3000 else 0, 0) for i in range(1, 3001)])

    # 08: complete binary tree n=10000 -> YES
    write_case(8, build_complete(10000))

    # 09: complete binary tree n=9998 + 2 extra nodes forming depth-2 tail on a leaf -> NO
    nodes9 = [list(t) for t in build_complete(9998)]
    # Attach 9999 as left child of leaf 9998, and 10000 as left child of 9999 -> node 9998 has h(L)=2, h(R)=0!
    nodes9[9997][1] = 9999
    nodes9.append([9999, 10000, 0])
    nodes9.append([10000, 0, 0])
    write_case(9, [(v, l, r) for v, l, r in nodes9])

    # 10: large balanced random tree n=12000 -> YES
    write_case(10, build_balanced_random(rng, 12000))


if __name__ == "__main__":
    main()
