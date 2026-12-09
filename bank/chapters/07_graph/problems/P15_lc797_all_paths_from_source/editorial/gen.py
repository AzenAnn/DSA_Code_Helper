import os
import random
import sys


def format_dag(n, edges):
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260715)

    # 01: LC 797 sample 1
    c1 = (4, [(0, 1), (0, 2), (1, 3), (2, 3)])

    # 02: LC 797 sample 2
    c2 = (5, [(0, 4), (0, 3), (0, 1), (1, 3), (1, 2), (1, 4), (2, 3), (3, 4)])

    # 03: Minimum n=2, m=1
    c3 = (2, [(0, 1)])

    # 04: No path from 0 to n-1
    c4 = (6, [(0, 1), (1, 2), (0, 3), (3, 4), (2, 4)])

    # 05: DAG with dead-end branches
    c5 = (8, [(0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (3, 7), (4, 6), (5, 7), (2, 4)])

    # 06: Non-monotonic topological order (0 -> 5 -> 3 -> 1 -> 6, 0 -> 4 -> 2 -> 6)
    e6 = [(0, 5), (5, 3), (3, 1), (1, 6), (0, 4), (4, 2), (2, 6), (5, 2), (4, 1), (3, 6)]
    rng.shuffle(e6)
    c6 = (7, e6)

    # 07: Chain of 6 diamonds (n=19? No, n<=15 -> 4 diamonds + split, n=13)
    # layers: 0 -> {1,2} -> 3 -> {4,5} -> 6 -> {7,8} -> 9 -> {10,11} -> 12 (16 paths)
    # add cross edges for 64 paths
    e7 = [
        (0, 1), (0, 2), (1, 3), (2, 3),
        (3, 4), (3, 5), (4, 6), (5, 6),
        (6, 7), (6, 8), (7, 9), (8, 9),
        (9, 10), (9, 11), (10, 12), (11, 12),
        (1, 2), (4, 5), (7, 8), (10, 11),
    ]
    rng.shuffle(e7)
    c7 = (13, e7)

    # 08: Random dense DAG n=12
    e8 = []
    for u in range(12):
        for v in range(u + 1, 12):
            if rng.random() < 0.65:
                e8.append((u, v))
    rng.shuffle(e8)
    c8 = (12, e8)

    # 09: Complete DAG n=13 (2^11 = 2048 paths, ~37KB output)
    e9 = [(u, v) for u in range(13) for v in range(u + 1, 13)]
    rng.shuffle(e9)
    c9 = (13, e9)

    # 10: Complete DAG n=15 minus a few edges (~4000-6000 paths, ~120KB output < 200KB)
    e10 = [(u, v) for u in range(15) for v in range(u + 1, 15)]
    # Remove edge (0, 1) and (1, 2) etc? Keep ~90% edges so paths ~5000
    e10 = [e for e in e10 if e not in {(0, 1), (2, 3), (4, 5), (1, 14)}]
    rng.shuffle(e10)
    c10 = (15, e10)

    for idx, (n, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_dag(n, edges))


if __name__ == "__main__":
    main()
