import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def gen_large_dag(n: int, m: int, rng: random.Random):
    perm = list(range(1, n + 1))
    rng.shuffle(perm)
    edges = []
    for i in range(0, n - 1, 2):
        if len(edges) < m:
            edges.append((perm[i], perm[i + 1]))
    while len(edges) < m:
        i = rng.randrange(n - 1)
        j = rng.randrange(i + 1, min(n, i + 500))
        edges.append((perm[i], perm[j]))
    rng.shuffle(edges)
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260701)

    # 01: Multi-solution DAG with isolated vertex and parallel edge
    c1 = (5, [(1, 2), (1, 3), (2, 4), (3, 4), (1, 2)])

    # 02: Directed cycle + self-loop
    c2 = (6, [(1, 2), (2, 3), (3, 4), (4, 2), (5, 5)])

    # 03: Zero edges (all isolated vertices)
    c3 = (10, [])

    # 04: Unique topo order reverse-numbered chain (n=1000)
    e4 = [(i, i - 1) for i in range(1000, 1, -1)]
    rng.shuffle(e4)
    c4 = (1000, e4)

    # 05: Pure 2-cycle & self-loop mixed with valid edges
    c5 = (4, [(1, 2), (3, 4), (4, 3)])

    # 06: Multiple components: big valid DAG + hidden 3-cycle in disconnected component
    e6 = gen_large_dag(400, 1000, rng)
    e6.extend([(401, 402), (402, 403), (403, 401)])
    rng.shuffle(e6)
    c6 = (405, e6)

    # 07: Heavy parallel edges into a sink & diamond layers
    e7 = []
    for u in range(1, 51):
        for _ in range(10):
            e7.append((u, 51))
    for v in range(52, 101):
        e7.append((51, v))
        e7.append((51, v))
    rng.shuffle(e7)
    c7 = (100, e7)

    # 08: Large graph with hidden cycle (n=12000, m=18000, ~210KB)
    e8 = gen_large_dag(12000, 17999, rng)
    u0, v0 = e8[0]
    e8.append((v0, u0))
    rng.shuffle(e8)
    c8 = (12000, e8)

    # 09: Large layered wide DAG (n=15000, m=18000, ~215KB)
    layers = [list(range(k * 1500 + 1, (k + 1) * 1500 + 1)) for k in range(10)]
    e9 = []
    for k in range(9):
        for _ in range(2000):
            u = rng.choice(layers[k])
            v = rng.choice(layers[k + 1])
            e9.append((u, v))
    rng.shuffle(e9)
    c9 = (15000, e9)

    # 10: Large valid random DAG (n=20000, m=18000, ~215KB)
    c10 = (20000, gen_large_dag(20000, 18000, rng))

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_graph(n, edges))


if __name__ == "__main__":
    main()
