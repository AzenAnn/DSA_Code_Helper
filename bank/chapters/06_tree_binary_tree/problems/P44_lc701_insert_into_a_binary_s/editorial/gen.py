#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, x: int, nodes: list[tuple[int, int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [f"{len(nodes)} {x}"] + [f"{v} {l} {r}" for v, l, r in nodes]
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
    rng = random.Random(20260644)

    # 01, 02: samples
    write_case(1, 5, [(4, 2, 3), (2, 4, 5), (7, 0, 0), (1, 0, 0), (3, 0, 0)])
    write_case(2, 42, [])
    # 03: single node
    write_case(3, -5, [(0, 0, 0)])
    # 04: insert new global min
    write_case(4, -100, build_from_sorted([10, 20, 30, 40, 50, 60, 70]))
    # 05: insert new global max
    write_case(5, 100, build_from_sorted([10, 20, 30, 40, 50, 60, 70]))
    # 06: extreme +-10^9 values
    write_case(6, 1000000000, build_from_sorted([-1000000000, -1, 0, 1, 999999999]))
    # 07: left chain n=1000, insert new min at bottom
    write_case(7, -10000, [((1000 - i) * 5, i + 1 if i < 1000 else 0, 0) for i in range(1, 1001)])
    # 08: right chain n=3000, insert between middle nodes
    write_case(8, 3001, [(i * 2, 0, i + 1 if i < 3000 else 0) for i in range(1, 3001)])
    # 09: balanced BST n=8000
    s9 = sorted(rng.sample(range(-100000000, 100000000), 8001))
    x9 = s9.pop(4000)
    write_case(9, x9, build_from_sorted(s9))
    # 10: random BST n=10000
    vals10 = rng.sample(range(-10000000, 10000000), 10001)
    x10 = vals10.pop()
    write_case(10, x10, build_random_bst(vals10))


if __name__ == "__main__":
    main()
