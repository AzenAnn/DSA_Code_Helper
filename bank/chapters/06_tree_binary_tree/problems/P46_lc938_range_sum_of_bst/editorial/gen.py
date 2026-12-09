#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, low: int, high: int, nodes: list[tuple[int, int, int]]) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    lines = [f"{len(nodes)} {low} {high}"] + [f"{v} {l} {r}" for v, l, r in nodes]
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
    rng = random.Random(20260646)

    # 01, 02: samples
    write_case(1, 7, 15, [(10, 2, 3), (5, 4, 5), (15, 0, 6), (3, 0, 0), (7, 0, 0), (18, 0, 0)])
    write_case(2, 6, 10, [(10, 2, 3), (5, 4, 5), (15, 6, 7), (3, 8, 0), (7, 9, 0), (13, 0, 0), (18, 0, 0), (1, 0, 0), (6, 0, 0)])

    # 03: empty intersection -> 0
    write_case(3, 11, 14, build_from_sorted([1, 5, 10, 15, 20, 25]))

    # 04: negative values & cancellation
    write_case(4, -50, 50, build_from_sorted([-100, -50, -20, -10, 0, 10, 20, 50, 100]))

    # 05: 64-bit overflow test (sum > 2^31 - 1)
    vals5 = [900000000 + i * 1000 for i in range(100)]
    write_case(5, 900000000, 1000000000, build_from_sorted(vals5))

    # 06: full tree range
    vals6 = sorted(rng.sample(range(-1000000000, 1000000000), 200))
    write_case(6, -1000000000, 1000000000, build_from_sorted(vals6))

    # 07: left chain n=1500
    n7 = 1500
    nodes7 = [((n7 - i + 1) * 100000, i + 1 if i < n7 else 0, 0) for i in range(1, n7 + 1)]
    write_case(7, 30000000, 90000000, nodes7)

    # 08: right chain n=4000
    n8 = 4000
    nodes8 = [(i * 50000 - 100000000, 0, i + 1 if i < n8 else 0) for i in range(1, n8 + 1)]
    write_case(8, -20000000, 50000000, nodes8)

    # 09: balanced BST n=9000, narrow range
    vals9 = sorted(rng.sample(range(-1000000000, 1000000000), 9000))
    write_case(9, vals9[4000], vals9[4200], build_from_sorted(vals9))

    # 10: random BST n=12000, wide range (guaranteed > 32-bit sum)
    vals10 = rng.sample(range(0, 1000000000), 12000)
    s10 = sorted(vals10)
    write_case(10, s10[1000], s10[11000], build_random_bst(vals10))


if __name__ == "__main__":
    main()
