import os
import random
import sys


def format_edges(n, edges):
    lines = [str(n)]
    for u, v in edges:
        if u > v:
            u, v = v, u
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def gen_unicyclic(rng, n, extra_edge=None, shuffle_edges=True):
    edges = []
    seen = set()
    for i in range(2, n + 1):
        p = rng.randint(1, i - 1)
        a, b = (p, i) if p < i else (i, p)
        edges.append((a, b))
        seen.add((a, b))
    if extra_edge is None:
        while True:
            u = rng.randint(1, n)
            v = rng.randint(1, n)
            if u == v:
                continue
            a, b = (u, v) if u < v else (v, u)
            if (a, b) not in seen:
                extra_edge = (a, b)
                break
    edges.append(extra_edge)
    if shuffle_edges:
        rng.shuffle(edges)
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260716)

    # 01: LC 684 sample 1
    c1 = (3, [(1, 2), (1, 3), (2, 3)])

    # 02: LC 684 sample 2
    c2 = (5, [(1, 2), (2, 3), (3, 4), (1, 4), (1, 5)])

    # 03: Pure cycle n=100
    e3 = [(i, i + 1) for i in range(1, 100)] + [(1, 100)]
    c3 = (100, e3)

    # 04: Early triangle + long tail n=500
    e4 = [(1, 2), (2, 3), (1, 3)] + [(i, i + 1) for i in range(3, 500)]
    c4 = (500, e4)

    # 05: Star tree + 1 chord n=1000
    e5 = [(1, i) for i in range(2, 1001)] + [(400, 900)]
    rng.shuffle(e5)
    c5 = (1000, e5)

    # 06: Long chain closed into single cycle n=3000
    e6 = [(i, i + 1) for i in range(1, 3000)] + [(1, 3000)]
    rng.shuffle(e6)
    c6 = (3000, e6)

    # 07: Chain with middle chord n=4000
    e7 = [(i, i + 1) for i in range(1, 4000)] + [(1234, 2345)]
    rng.shuffle(e7)
    c7 = (4000, e7)

    # 08: Random unicyclic n=6000
    c8 = (6000, gen_unicyclic(rng, 6000))

    # 09: Random unicyclic n=8000
    c9 = (8000, gen_unicyclic(rng, 8000))

    # 10: Max size n=10000
    c10 = (10000, gen_unicyclic(rng, 10000))

    for idx, (n, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_edges(n, edges))


if __name__ == "__main__":
    main()
