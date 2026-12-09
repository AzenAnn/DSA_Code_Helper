#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, lines: list[str]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def build_from_sorted(arr: list[int]) -> list[tuple[int, int, int]]:
    # Build balanced BST with 1-based indexing iteratively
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


def format_tree(p: int, nodes: list[tuple[int, int, int]]) -> list[str]:
    out = [f"{len(nodes)} {p}"]
    for val, l, r in nodes:
        out.append(f"{val} {l} {r}")
    return out


def main() -> None:
    rng = random.Random(20260640)

    # 01: sample 1
    write_case(1, ["3 1", "2 2 3", "1 0 0", "3 0 0"])
    # 02: sample 2
    write_case(2, ["6 6", "5 2 3", "3 4 5", "6 0 0", "2 6 0", "4 0 0", "1 0 0"])
    # 03: single node
    write_case(3, ["1 42", "42 0 0"])

    # 04: target has deep right-subtree left-chain
    # root=50, right=100, then 99, 98, ..., 51 on left chain
    nodes4 = [(50, 2, 3), (10, 0, 0)]
    for k in range(50):
        idx = 3 + k
        val = 100 - k
        nxt_l = idx + 1 if k < 49 else 0
        nodes4.append((val, nxt_l, 0))
    write_case(4, format_tree(50, nodes4))

    # 05: target has no right subtree, must backtrack up multiple ancestors
    # root=100, left=10, then right chain 20, 30, ..., 90
    nodes5 = [(100, 2, 0)]
    for k in range(9):
        idx = 2 + k
        val = (k + 1) * 10
        nxt_r = idx + 1 if k < 8 else 0
        nodes5.append((val, 0, nxt_r))
    write_case(5, format_tree(90, nodes5))

    # 06: negative and 10^9 extreme values
    vals6 = [-1000000000, -500000000, -1, 0, 1, 500000000, 999999999, 1000000000]
    nodes6 = build_from_sorted(vals6)
    write_case(6, format_tree(-1000000000, nodes6))

    # 07: right-skewed chain n=1000
    n7 = 1000
    nodes7 = [(i * 3 - 1500, 0, i + 1 if i < n7 else 0) for i in range(1, n7 + 1)]
    write_case(7, format_tree(500 * 3 - 1500, nodes7))

    # 08: left-skewed chain n=3000, query deepest leaf
    n8 = 3000
    nodes8 = [((n8 - i + 1) * 2, i + 1 if i < n8 else 0, 0) for i in range(1, n8 + 1)]
    write_case(8, format_tree(2, nodes8))

    # 09: balanced BST n=8000
    vals9 = sorted(rng.sample(range(-100000000, 100000000), 8000))
    nodes9 = build_from_sorted(vals9)
    write_case(9, format_tree(vals9[4321], nodes9))

    # 10: random BST n=10000
    vals10 = rng.sample(range(-1000000000, 1000000000), 10000)
    nodes10 = build_random_bst(vals10)
    s10 = sorted(vals10)
    write_case(10, format_tree(s10[7777], nodes10))


if __name__ == "__main__":
    main()
