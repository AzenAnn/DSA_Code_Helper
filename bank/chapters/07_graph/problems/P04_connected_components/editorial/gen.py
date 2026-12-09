import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260704)

    # 01: Basic small graph with multiple components
    c1 = format_graph(6, [(1, 2), (2, 3), (4, 5)])

    # 02: Single vertex, no edges
    c2 = format_graph(1, [])

    # 03: All isolated vertices
    c3 = format_graph(15, [])

    # 04: Already fully connected tree
    e4 = [(i, i + 1) for i in range(1, 10)]
    rng.shuffle(e4)
    c4 = format_graph(10, e4)

    # 05: Heavy parallel edges and self-loops
    e5 = [
        (1, 1), (2, 2), (3, 3), (1, 2), (2, 1), (1, 2),
        (4, 5), (5, 4), (4, 4), (5, 5), (6, 6), (7, 8), (8, 7),
    ]
    c5 = format_graph(9, e5)

    # 06: Mix of cycles, paths, and isolated nodes
    e6 = []
    # Cycle 1..10
    for i in range(1, 10):
        e6.append((i, i + 1))
    e6.append((10, 1))
    # Path 11..25
    for i in range(11, 25):
        e6.append((i, i + 1))
    # Star centered at 30 with 31..40
    for i in range(31, 41):
        e6.append((30, i))
    # 26..29 and 41..50 isolated
    rng.shuffle(e6)
    c6 = format_graph(50, e6)

    # 07: Medium random sparse graph
    n7 = 1000
    e7 = [(rng.randint(1, n7), rng.randint(1, n7)) for _ in range(1200)]
    c7 = format_graph(n7, e7)

    # 08: Long chain (anti-recursive-DFS stack overflow test)
    n8 = 15000
    perm8 = list(range(1, n8 + 1))
    rng.shuffle(perm8)
    e8 = [(perm8[i], perm8[i + 1]) for i in range(n8 - 1)]
    rng.shuffle(e8)
    c8 = format_graph(n8, e8)

    # 09: Multiple dense local clusters + isolated nodes
    n9 = 5000
    e9 = []
    clusters = [(1, 1000), (1001, 2200), (2201, 3500), (3501, 4500)]
    for l, r in clusters:
        for i in range(l, r):
            e9.append((i, i + 1))
        for _ in range(3000):
            e9.append((rng.randint(l, r), rng.randint(l, r)))
    # 4501..5000 remain mostly isolated with a few self-loops
    for i in range(4501, 4600):
        e9.append((i, i))
    rng.shuffle(e9)
    c9 = format_graph(n9, e9)

    # 10: Large sparse graph (stay well under 250 KB)
    n10 = 20000
    e10 = []
    for _ in range(18000):
        e10.append((rng.randint(1, n10), rng.randint(1, n10)))
    c10 = format_graph(n10, e10)

    cases = [
        ("01", c1),
        ("02", c2),
        ("03", c3),
        ("04", c4),
        ("05", c5),
        ("06", c6),
        ("07", c7),
        ("08", c8),
        ("09", c9),
        ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
