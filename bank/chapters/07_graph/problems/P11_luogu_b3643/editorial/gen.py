import os
import random
import sys


def format_graph(n, edges):
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def gen_simple_edges(rng, n, m):
    seen = set()
    edges = []
    while len(edges) < m:
        u = rng.randint(1, n)
        v = rng.randint(1, n)
        if u == v:
            continue
        key = (u, v) if u < v else (v, u)
        if key in seen:
            continue
        seen.add(key)
        edges.append((u, v))
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260711)

    # 01: Official sample
    c1 = (5, [(1, 2), (2, 3), (3, 5), (1, 3), (3, 4)])

    # 02: Single vertex, zero edges
    c2 = (1, [])

    # 03: Isolated vertices only
    c3 = (10, [])

    # 04: Complete graph K15
    e4 = [(u, v) for u in range(1, 16) for v in range(u + 1, 16)]
    rng.shuffle(e4)
    c4 = (15, e4)

    # 05: Disconnected cycles + isolated vertices n=20
    e5 = [(1, 2), (2, 3), (3, 4), (4, 1), (10, 11), (11, 12), (12, 10), (15, 20)]
    rng.shuffle(e5)
    c5 = (20, e5)

    # 06: Complete bipartite K15,15
    e6 = [(u, v) for u in range(1, 16) for v in range(16, 31)]
    rng.shuffle(e6)
    c6 = (30, e6)

    # 07: Shuffled tree n=80
    e7 = [(rng.randint(1, i - 1), i) for i in range(2, 81)]
    rng.shuffle(e7)
    c7 = (80, e7)

    # 08: Medium sparse random graph n=150, m=1500
    c8 = (150, gen_simple_edges(rng, 150, 1500))

    # 09: Medium dense random graph n=180, m=8000 (matrix ~65KB + adj ~65KB)
    c9 = (180, gen_simple_edges(rng, 180, 8000))

    # 10: Larger graph n=250, m=5000 (matrix ~125KB + adj ~45KB < 180KB)
    c10 = (250, gen_simple_edges(rng, 250, 5000))

    for idx, (n, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_graph(n, edges))


if __name__ == "__main__":
    main()
