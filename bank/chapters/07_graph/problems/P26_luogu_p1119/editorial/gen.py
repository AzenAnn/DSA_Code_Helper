import os
import random
import sys


def fmt(n: int, tv: list[int], edges: list[tuple[int, int, int]], queries: list[tuple[int, int, int]]) -> str:
    lines = [f"{n} {len(edges)}", " ".join(map(str, tv))]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    lines.append(str(len(queries)))
    for x, y, t in queries:
        lines.append(f"{x} {y} {t}")
    return "\n".join(lines) + "\n"


def gen_simple_graph(rng: random.Random, n: int, m: int, max_w: int = 10000) -> list[tuple[int, int, int]]:
    used = set()
    edges = []
    # spanning tree first if m >= n-1
    if m >= n - 1:
        for i in range(1, n):
            p = rng.randint(0, i - 1)
            u, v = (p, i) if p < i else (i, p)
            used.add((u, v))
            edges.append((u, v, rng.randint(1, max_w)))
    while len(edges) < m:
        u = rng.randint(0, n - 1)
        v = rng.randint(0, n - 1)
        if u == v:
            continue
        if u > v:
            u, v = v, u
        if (u, v) in used:
            continue
        used.add((u, v))
        edges.append((u, v, rng.randint(1, max_w)))
    rng.shuffle(edges)
    return edges


def gen_queries(rng: random.Random, n: int, q: int, max_t: int) -> list[tuple[int, int, int]]:
    ts = sorted(rng.randint(0, max_t) for _ in range(q))
    return [(rng.randint(0, n - 1), rng.randint(0, n - 1), t) for t in ts]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260726)

    # 01: classic sample
    c1 = (4, [1, 2, 3, 4], [(0, 2, 1), (2, 3, 1), (3, 1, 2), (2, 1, 4), (0, 3, 5)],
          [(2, 0, 2), (0, 1, 2), (0, 1, 3), (0, 1, 4)])
    # 02: self query & unbuilt endpoint edge cases
    c2 = (3, [5, 10, 20], [(0, 1, 3), (1, 2, 4)],
          [(0, 0, 4), (0, 0, 5), (1, 1, 9), (1, 1, 10), (0, 2, 15), (0, 2, 20), (2, 2, 25)])
    # 03: many equal t_i
    c3 = (6, [2, 2, 2, 5, 5, 5],
          [(0, 3, 10), (3, 1, 10), (0, 4, 2), (4, 1, 2), (1, 5, 3), (2, 5, 4), (0, 2, 100)],
          [(0, 1, 1), (0, 2, 2), (0, 1, 2), (0, 1, 5), (0, 2, 5), (3, 5, 5)])
    # 04: all t_i = 0 static graph
    e4 = gen_simple_graph(rng, 25, 120, 500)
    c4 = (25, [0] * 25, e4, gen_queries(rng, 25, 200, 10))
    # 05: permanently disconnected components
    e5 = [(0, 1, 5), (1, 2, 6), (3, 4, 7), (4, 5, 8)]
    c5 = (6, [1, 2, 3, 4, 5, 6], e5,
          [(0, 2, 2), (0, 2, 3), (0, 3, 10), (3, 5, 6), (2, 5, 100)])
    # 06: chain where middle node repairs last (0 - 5 - 1 - 4 - 2 - 3)
    order6 = [0, 5, 1, 4, 2, 3]
    e6 = [(order6[i], order6[i + 1], 10) for i in range(5)]
    c6 = (6, [1, 2, 3, 4, 5, 10], e6,
          [(0, 1, 5), (0, 3, 9), (0, 1, 10), (0, 3, 10), (1, 2, 4), (1, 2, 5)])
    # 07: N=80, M=1500, Q=3000
    tv7 = sorted(rng.randint(0, 50000) for _ in range(80))
    c7 = (80, tv7, gen_simple_graph(rng, 80, 1500, 10000), gen_queries(rng, 80, 3000, 55000))
    # 08: N=150, M=4000, Q=5000
    tv8 = sorted(rng.randint(0, 80000) for _ in range(150))
    c8 = (150, tv8, gen_simple_graph(rng, 150, 4000, 50000), gen_queries(rng, 150, 5000, 85000))
    # 09: N=200, M=2000, Q=8000
    tv9 = sorted(rng.randint(0, 100000) for _ in range(200))
    c9 = (200, tv9, gen_simple_graph(rng, 200, 2000, 100000), gen_queries(rng, 200, 8000, 100000))
    # 10: N=200, M=6000, Q=5000
    tv10 = sorted(rng.randint(0, 100000) for _ in range(200))
    c10 = (200, tv10, gen_simple_graph(rng, 200, 6000, 100000), gen_queries(rng, 200, 5000, 100000))

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, tv, edges, qs) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, tv, edges, qs))


if __name__ == "__main__":
    main()
