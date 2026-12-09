#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, key: int, nodes: list[tuple[int, int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [f"{len(nodes)} {key}"] + [f"{v} {l} {r}" for v, l, r in nodes]
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def build_from_sorted(arr: list[int]) -> list[tuple[int, int, int]]:
    n = len(arr)
    nodes = [[0, 0, 0] for _ in range(n + 1)]
    nxt = 1

    def rec(l: int, r: int) -> int:
        nonlocal nxt
        if l > r:
            return 0
        m = (l + r) // 2
        u = nxt
        nxt += 1
        nodes[u][0] = arr[m]
        nodes[u][1] = rec(l, m - 1)
        nodes[u][2] = rec(m + 1, r)
        return u

    rec(0, n - 1)
    return [(nodes[i][0], nodes[i][1], nodes[i][2]) for i in range(1, n + 1)]


def build_random_bst(vals: list[int]) -> list[tuple[int, int, int]]:
    n = len(vals)
    v = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    v[1] = vals[0]
    for i in range(2, n + 1):
        x = vals[i - 1]
        v[i] = x
        cur = 1
        while True:
            if x < v[cur]:
                if lc[cur] == 0:
                    lc[cur] = i
                    break
                cur = lc[cur]
            else:
                if rc[cur] == 0:
                    rc[cur] = i
                    break
                cur = rc[cur]
    return [(v[i], lc[i], rc[i]) for i in range(1, n + 1)]


def main() -> None:
    rng = random.Random(20260645)

    # 01, 02: samples
    write_case(1, 3, [(5, 2, 3), (3, 4, 5), (6, 0, 6), (2, 0, 0), (4, 0, 0), (7, 0, 0)])
    write_case(2, 10, [(10, 0, 0)])

    # 03: target not found
    write_case(3, 99, build_from_sorted([10, 20, 30, 40, 50]))

    # 04: delete degree-2 root where successor is deep left child AND has a right subtree
    # root=50 (l=20, r=80); 80 has l=60, r=90; 60 has l=55, r=70; 55 has l=0, r=57
    nodes4 = [
        (50, 2, 3),
        (20, 4, 5),
        (80, 6, 7),
        (10, 0, 0),
        (30, 0, 0),
        (60, 8, 9),
        (90, 0, 0),
        (55, 0, 10),
        (70, 0, 0),
        (57, 0, 0),
    ]
    write_case(4, 50, nodes4)

    # 05: delete single-child root
    write_case(5, 10, [(10, 2, 0), (5, 3, 4), (2, 0, 0), (8, 0, 0)])

    # 06: extreme values
    write_case(6, -1000000000, build_from_sorted([-1000000000, -500, 0, 500, 1000000000]))

    # 07: left chain n=1000, delete middle node
    write_case(7, 500 * 3, [((1001 - i) * 3, i + 1 if i < 1000 else 0, 0) for i in range(1, 1001)])

    # 08: right chain n=3000, delete root
    write_case(8, 2, [(i * 2, 0, i + 1 if i < 3000 else 0) for i in range(1, 3001)])

    # 09: balanced BST n=8000, delete root (degree 2, deep successor)
    vals9 = sorted(rng.sample(range(-100000000, 100000000), 8000))
    nodes9 = build_from_sorted(vals9)
    write_case(9, nodes9[0][0], nodes9)

    # 10: random BST n=10000, delete a degree-2 internal node
    vals10 = rng.sample(range(-10000000, 10000000), 10000)
    nodes10 = build_random_bst(vals10)
    deg2 = [v for v, l, r in nodes10 if l != 0 and r != 0]
    write_case(10, rng.choice(deg2), nodes10)


if __name__ == "__main__":
    main()
