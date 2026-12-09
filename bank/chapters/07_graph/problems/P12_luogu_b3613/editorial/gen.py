import os
import random
import sys


def format_cases(groups):
    lines = [str(len(groups))]
    for n, edges in groups:
        lines.append(f"{n} {len(edges)}")
        for u, v in edges:
            lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def gen_directed_simple(rng, n, m):
    seen = set()
    edges = []
    while len(edges) < m:
        u = rng.randint(1, n)
        v = rng.randint(1, n)
        if u == v or (u, v) in seen:
            continue
        seen.add((u, v))
        edges.append((u, v))
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260712)

    # 01: Official sample
    c1 = [
        (4, [(1, 2), (2, 3), (2, 4)]),
        (5, [(1, 3), (2, 5), (4, 1), (4, 2)]),
    ]

    # 02: Single vertex zero edges
    c2 = [(1, [])]

    # 03: Reverse order edges
    c3 = [(6, [(1, 6), (1, 5), (1, 2), (3, 5), (3, 1), (3, 4), (6, 1)])]

    # 04: Multiple groups with empty-edge graphs
    c4 = [
        (3, []),
        (4, [(4, 1)]),
        (2, []),
        (5, [(2, 5), (2, 1), (5, 3)]),
    ]

    # 05: Out-star n=2000
    e5 = [(1, v) for v in range(2000, 1, -1)]
    rng.shuffle(e5)
    c5 = [(2000, e5)]

    # 06: Complete directed graph n=25 (600 edges)
    e6 = [(u, v) for u in range(1, 26) for v in range(1, 26) if u != v]
    rng.shuffle(e6)
    c6 = [(25, e6)]

    # 07: Many small groups T=1000 (tests O(n) per-case clearing)
    c7 = []
    for _ in range(1000):
        n = rng.randint(2, 6)
        m = rng.randint(0, min(8, n * (n - 1)))
        c7.append((n, gen_directed_simple(rng, n, m)))

    # 08: 20 medium random groups
    c8 = []
    for _ in range(20):
        n = 300
        c8.append((n, gen_directed_simple(rng, n, 500)))

    # 09: Single large sparse directed graph n=12000, m=15000 (~175KB)
    c9 = [(12000, gen_directed_simple(rng, 12000, 15000))]

    # 10: 5 large groups summing to n=12000, m=15000
    c10 = [(2400, gen_directed_simple(rng, 2400, 3000)) for _ in range(5)]

    for idx, groups in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_cases(groups))


if __name__ == "__main__":
    main()
