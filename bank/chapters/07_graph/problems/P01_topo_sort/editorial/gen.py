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
    # Add a partial chain so ordering is non-trivial, then random forward edges + parallel edges
    for i in range(0, n - 1, 2):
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
    e1 = [(1, 2), (1, 3), (2, 4), (3, 4), (1, 2)]

    # 02: Directed cycle + self-loop case
    e2 = [(1, 2), (2, 3), (3, 4), (4, 2), (5, 5)]

    # 03: Large graph with hidden cycle among 50000 nodes
    n3 = 50000
    e3 = gen_large_dag(n3, 99999, rng)
    # Add a cycle on 3 nodes (pick an existing chain edge u->v and add v->u)
    u0, v0 = e3[0]
    e3.append((v0, u0))

    # 04: Large valid DAG (n=100000, m=200000)
    n4 = 100000
    e4 = gen_large_dag(n4, 200000, rng)

    cases = [
        ("01", format_graph(5, e1)),
        ("02", format_graph(6, e2)),
        ("03", format_graph(n3, e3)),
        ("04", format_graph(n4, e4)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
