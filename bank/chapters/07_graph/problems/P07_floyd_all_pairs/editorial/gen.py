import os
import random
import sys


def format_case(n: int, threshold: int, edges) -> str:
    lines = [f"{n} {len(edges)} {threshold}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260707)

    # 01: Classic LeetCode 1334 example 2 (5 nodes, threshold 2)
    c1 = format_case(5, 2, [
        (1, 2, 2), (1, 5, 8), (2, 3, 3), (2, 5, 2), (3, 4, 1), (4, 5, 1),
    ])

    # 02: Single city boundary
    c2 = format_case(1, 100, [])

    # 03: Threshold = 0 (positive edges mean 0 reachable others for all cities -> tie -> n)
    c3 = format_case(8, 0, [(1, 2, 1), (2, 3, 1), (3, 4, 1), (5, 6, 2), (7, 8, 1)])

    # 04: Parallel edges (lighter edge appears both before & after heavier) + self-loops
    e4 = [
        (1, 2, 100), (1, 2, 3), (1, 2, 50),
        (2, 3, 4), (2, 3, 20),
        (3, 4, 10), (3, 4, 2),
        (1, 4, 100), (4, 4, 1), (2, 2, 1), (1, 1, 5),
        (4, 5, 6), (4, 5, 5),
    ]
    c4 = format_case(5, 7, e4)

    # 05: Disconnected graph with multiple isolated cities
    e5 = [(1, 2, 2), (2, 3, 2), (3, 1, 3), (5, 6, 1), (8, 9, 4)]
    # Cities 4, 7, 10 are isolated -> 0 reachable -> largest is 10
    c5 = format_case(10, 5, e5)

    # 06: Exact threshold boundary (d == threshold vs d == threshold + 1)
    e6 = [
        (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 5, 6),
        (1, 6, 10), (6, 7, 1), (2, 7, 10),
    ]
    c6 = format_case(7, 10, e6)

    # 07: Multi-hop relay much shorter than direct edges (tests proper k-outer Floyd)
    n7 = 30
    e7 = []
    # Direct heavy clique edges
    for i in range(1, n7 + 1):
        for j in range(i + 1, n7 + 1):
            if rng.random() < 0.25:
                e7.append((i, j, rng.randint(5000, 9000)))
    # Shuffled light spine so multi-hop through arbitrary intermediate vertices wins
    perm7 = list(range(1, n7 + 1))
    rng.shuffle(perm7)
    for i in range(n7 - 1):
        e7.append((perm7[i], perm7[i + 1], rng.randint(10, 30)))
    rng.shuffle(e7)
    c7 = format_case(n7, 250, e7)

    # 08: Large weights (up to 1e6) and long paths
    n8 = 80
    e8 = []
    for i in range(1, n8):
        e8.append((i, i + 1, rng.randint(800000, 1000000)))
    for _ in range(300):
        u = rng.randint(1, n8)
        v = rng.randint(1, n8)
        e8.append((u, v, rng.randint(500000, 1000000)))
    rng.shuffle(e8)
    c8 = format_case(n8, 12000000, e8)

    # 09: Medium dense random graph (n=100, m=2500)
    n9 = 100
    e9 = []
    for i in range(2, n9 + 1):
        e9.append((rng.randint(1, i - 1), i, rng.randint(1, 500)))
    while len(e9) < 2500:
        u = rng.randint(1, n9)
        v = rng.randint(1, n9)
        e9.append((u, v, rng.randint(1, 1000)))
    rng.shuffle(e9)
    c9 = format_case(n9, 120, e9)

    # 10: Max scale stress test (n=150, m=8000, ~105 KB)
    n10 = 150
    e10 = []
    for i in range(2, n10 + 1):
        e10.append((rng.randint(1, i - 1), i, rng.randint(1, 1000)))
    while len(e10) < 8000:
        u = rng.randint(1, n10)
        v = rng.randint(1, n10)
        e10.append((u, v, rng.randint(1, 2000)))
    rng.shuffle(e10)
    c10 = format_case(n10, 150, e10)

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
