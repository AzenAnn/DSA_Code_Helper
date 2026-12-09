import os
import random
import sys


def format_cases(graphs) -> str:
    lines = [str(len(graphs))]
    for n, edges in graphs:
        lines.append(f"{n} {len(edges)}")
        for u, v in edges:
            lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def make_cycle(offset: int, length: int):
    edges = []
    for i in range(length):
        u = offset + i
        v = offset + ((i + 1) % length)
        edges.append((u, v))
    return edges


def make_random_bipartite(rng: random.Random, n: int, m: int, break_odd: bool = False):
    part = [rng.randint(0, 1) for _ in range(n + 1)]
    left = [i for i in range(1, n + 1) if part[i] == 0]
    right = [i for i in range(1, n + 1) if part[i] == 1]
    if not left or not right:
        left = list(range(1, n // 2 + 1))
        right = list(range(n // 2 + 1, n + 1))
    edges = []
    # Connect into a spanning tree across bipartition first
    for i in range(1, len(left)):
        edges.append((left[i], right[rng.randrange(len(right))]))
    for i in range(len(right)):
        edges.append((right[i], left[rng.randrange(len(left))]))
    while len(edges) < m:
        edges.append((rng.choice(left), rng.choice(right)))
    edges = edges[:m]
    if break_odd and len(left) >= 2:
        u, v = rng.sample(left, 2)
        if edges:
            edges[-1] = (u, v)
        else:
            edges.append((u, v))
    rng.shuffle(edges)
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260705)

    # 01: Basic even cycle (YES), odd cycle (NO), tree (YES)
    g1 = [
        (4, [(1, 2), (2, 3), (3, 4), (4, 1)]),
        (5, [(1, 2), (2, 3), (3, 4), (4, 5), (5, 1)]),
        (6, [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6)]),
    ]

    # 02: Edge cases (single node, zero edges, self-loop, parallel edges)
    g2 = [
        (1, []),
        (10, []),
        (1, [(1, 1)]),
        (4, [(1, 2), (2, 1), (1, 2), (2, 3), (3, 2), (3, 4)]),
        (5, [(1, 2), (3, 4), (5, 5)]),
    ]

    # 03: Disconnected graphs (odd cycle hidden in last component vs all even)
    g3 = [
        (9, [(1, 2), (2, 3), (3, 4), (4, 1), (5, 6), (7, 8), (8, 9), (9, 7)]),
        (10, [(1, 2), (2, 3), (3, 4), (4, 1), (5, 6), (6, 7), (7, 8), (8, 5), (9, 10)]),
        (7, [(1, 2), (3, 4), (5, 6), (6, 7), (7, 5)]),
    ]

    # 04: Cycles of lengths 3, 4, 5, 6, 7, 8
    g4 = [
        (3, make_cycle(1, 3)),
        (4, make_cycle(1, 4)),
        (5, make_cycle(1, 5)),
        (6, make_cycle(1, 6)),
        (7, make_cycle(1, 7)),
        (8, make_cycle(1, 8)),
    ]

    # 05: Complete bipartite K_{a,b} vs K_{a,b} + one same-side edge
    k_edges = [(i, j) for i in range(1, 16) for j in range(16, 31)]
    k_bad = list(k_edges) + [(3, 11)]
    rng.shuffle(k_edges)
    rng.shuffle(k_bad)
    g5 = [
        (30, k_edges),
        (30, k_bad),
    ]

    # 06: Disconnected with self-loops and heavy parallel edges
    e6_a = [(1, 2)] * 20 + [(2, 3)] * 20 + [(4, 5)] * 15 + [(5, 6)] * 15 + [(6, 7)] * 15 + [(7, 4)] * 15
    e6_b = list(e6_a) + [(8, 8)]
    e6_c = list(e6_a) + [(4, 6)]
    rng.shuffle(e6_a)
    rng.shuffle(e6_b)
    rng.shuffle(e6_c)
    g6 = [(10, e6_a), (10, e6_b), (10, e6_c)]

    # 07: Medium random bipartite and non-bipartite graphs
    g7 = [
        (800, make_random_bipartite(rng, 800, 2000, False)),
        (800, make_random_bipartite(rng, 800, 2000, True)),
        (600, make_random_bipartite(rng, 600, 1500, False)),
        (600, make_random_bipartite(rng, 600, 1500, True)),
    ]

    # 08: Long odd cycle + long even cycle (anti-recursive-DFS)
    n8a = 8001
    p8a = list(range(1, n8a + 1))
    rng.shuffle(p8a)
    e8a = [(p8a[i], p8a[(i + 1) % n8a]) for i in range(n8a)]
    rng.shuffle(e8a)

    n8b = 8000
    p8b = list(range(1, n8b + 1))
    rng.shuffle(p8b)
    e8b = [(p8b[i], p8b[(i + 1) % n8b]) for i in range(n8b)]
    rng.shuffle(e8b)
    g8 = [(n8a, e8a), (n8b, e8b)]

    # 09: Grid graph (always bipartite) + grid graph with one diagonal (odd triangle)
    R, C = 60, 60  # 3600 nodes, ~7080 edges
    grid_edges = []
    for r in range(R):
        for c in range(C):
            u = r * C + c + 1
            if r + 1 < R:
                grid_edges.append((u, (r + 1) * C + c + 1))
            if c + 1 < C:
                grid_edges.append((u, r * C + (c + 1) + 1))
    grid_bad = list(grid_edges) + [(1, C + 2)]
    rng.shuffle(grid_edges)
    rng.shuffle(grid_bad)
    g9 = [(R * C, grid_edges), (R * C, grid_bad)]

    # 10: Large multi-test stress (stay under 250 KB)
    g10 = [
        (3500, make_random_bipartite(rng, 3500, 3800, False)),
        (3500, make_random_bipartite(rng, 3500, 3800, True)),
        (3500, make_random_bipartite(rng, 3500, 3800, False)),
        (3500, make_random_bipartite(rng, 3500, 3800, True)),
        (3500, make_random_bipartite(rng, 3500, 3800, False)),
    ]

    cases = [
        ("01", format_cases(g1)),
        ("02", format_cases(g2)),
        ("03", format_cases(g3)),
        ("04", format_cases(g4)),
        ("05", format_cases(g5)),
        ("06", format_cases(g6)),
        ("07", format_cases(g7)),
        ("08", format_cases(g8)),
        ("09", format_cases(g9)),
        ("10", format_cases(g10)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
