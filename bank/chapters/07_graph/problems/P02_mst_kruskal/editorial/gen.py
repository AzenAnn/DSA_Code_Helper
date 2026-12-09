import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260702)

    # 01: Basic connected graph with parallel edge & self-loop
    c1 = (4, [(1, 2, 1), (1, 3, 4), (2, 3, 2), (2, 4, 5), (3, 4, 3), (1, 2, 10), (3, 3, 0)])

    # 02: Disconnected graph
    c2 = (5, [(1, 2, 100), (2, 3, 200), (1, 3, 50), (4, 5, 10)])

    # 03: Single vertex, zero edges -> 0
    c3 = (1, [])

    # 04: Zero-weight edges & equal weights
    c4 = (6, [(1, 2, 0), (2, 3, 0), (3, 4, 0), (4, 5, 0), (5, 6, 0), (1, 6, 10), (2, 5, 0)])

    # 05: Dense clique on 1..15 (105 edges >= n-1) + isolated vertex 16 -> -1!
    e5 = []
    for u in range(1, 16):
        for v in range(u + 1, 16):
            e5.append((u, v, rng.randint(1, 100)))
    c5 = (16, e5)

    # 06: Large-weight connected tree + extra heavier edges (n=5000, m=9000, long long overflow)
    n6 = 5000
    e6 = []
    for i in range(2, n6 + 1):
        p = rng.randint(1, i - 1)
        e6.append((p, i, rng.randint(500_000_000, 1_000_000_000)))
    for _ in range(4001):
        e6.append((rng.randint(1, n6), rng.randint(1, n6), rng.randint(1, 1_000_000_000)))
    rng.shuffle(e6)
    c6 = (n6, e6)

    # 07: Long chain + parallel edges & cycles (n=4000, m=10000)
    n7 = 4000
    e7 = [(i, i + 1, rng.randint(1, 500)) for i in range(1, n7)]
    while len(e7) < 10000:
        u = rng.randint(1, n7)
        v = rng.randint(1, n7)
        e7.append((u, v, rng.randint(1, 2000)))
    rng.shuffle(e7)
    c7 = (n7, e7)

    # 08: Large disconnected graph: 2 components of 5000 each (n=10000, m=12000 -> -1)
    n8 = 10000
    e8 = []
    for i in range(2, 5001):
        e8.append((rng.randint(max(1, i - 20), i - 1), i, rng.randint(1, 999)))
    for i in range(5002, 10001):
        e8.append((rng.randint(max(5001, i - 20), i - 1), i, rng.randint(1, 999)))
    while len(e8) < 12000:
        if rng.random() < 0.5:
            e8.append((rng.randint(1, 5000), rng.randint(1, 5000), rng.randint(0, 999)))
        else:
            e8.append((rng.randint(5001, 10000), rng.randint(5001, 10000), rng.randint(0, 999)))
    rng.shuffle(e8)
    c8 = (n8, e8)

    # 09: Large full-weight sparse graph (n=6000, m=10000, ~210KB)
    n9 = 6000
    e9 = []
    for i in range(2, n9 + 1):
        e9.append((rng.randint(max(1, i - 40), i - 1), i, rng.randint(100_000_000, 1_000_000_000)))
    while len(e9) < 10000:
        e9.append((rng.randint(1, n9), rng.randint(1, n9), rng.randint(0, 1_000_000_000)))
    rng.shuffle(e9)
    c9 = (n9, e9)

    # 10: Large sparse Kruskal stress test (n=10000, m=15000, ~220KB)
    n10 = 10000
    e10 = []
    for i in range(2, n10 + 1):
        e10.append((rng.randint(max(1, i - 50), i - 1), i, rng.randint(1, 999)))
    while len(e10) < 15000:
        e10.append((rng.randint(1, n10), rng.randint(1, n10), rng.randint(0, 999)))
    rng.shuffle(e10)
    c10 = (n10, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_graph(n, edges))


if __name__ == "__main__":
    main()
