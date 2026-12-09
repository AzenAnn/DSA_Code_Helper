import os
import random
import sys


def format_graph(n, edges):
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260713)

    # 01: Official sample
    c1 = (4, [(1, 2), (2, 4), (4, 3)])

    # 02: Single node
    c2 = (1, [])

    # 03: All isolated
    c3 = (10, [])

    # 04: Cycles, self-loops, parallel edges
    c4 = (8, [(1, 2), (2, 3), (3, 1), (3, 3), (1, 2), (4, 5), (5, 7), (7, 4), (6, 8), (8, 2)])

    # 05: Increasing chain 1->2->...->5000
    c5 = (5000, [(i, i + 1) for i in range(1, 5000)])

    # 06: Decreasing chain 5000->4999->...->1
    c6 = (5000, [(i + 1, i) for i in range(1, 5000)])

    # 07: Multiple SCCs of size 100 linked partially, N=3000
    e7 = []
    for blk in range(30):
        base = blk * 100 + 1
        for i in range(100):
            e7.append((base + i, base + (i + 1) % 100))
        if blk % 3 != 2 and blk + 1 < 30:
            e7.append((base + 50, base + 100))
    rng.shuffle(e7)
    c7 = (3000, e7)

    # 08: Large random graph with cycles N=8000, M=12000
    e8 = [(rng.randint(1, 8000), rng.randint(1, 8000)) for _ in range(12000)]
    c8 = (8000, e8)

    # 09: Sparse multi-component N=12000, M=14000
    e9 = []
    for _ in range(14000):
        u = rng.randint(1, 12000)
        v = rng.randint(max(1, u - 500), min(12000, u + 500))
        e9.append((u, v))
    c9 = (12000, e9)

    # 10: Max stress N=15000, M=16000 (~185KB)
    e10 = [(rng.randint(1, 15000), rng.randint(1, 15000)) for _ in range(16000)]
    c10 = (15000, e10)

    for idx, (n, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_graph(n, edges))


if __name__ == "__main__":
    main()
