import os
import random
import sys


def fmt(n: int, edges: list[tuple[int, int]]) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def make_bipartite(rng: random.Random, n: int, m: int) -> tuple[list[int], list[tuple[int, int]]]:
    side = [rng.randint(0, 1) for _ in range(n + 1)]
    left = [i for i in range(1, n + 1) if side[i] == 0]
    right = [i for i in range(1, n + 1) if side[i] == 1]
    if not left:
        left.append(right.pop())
        side[left[0]] = 0
    if not right:
        right.append(left.pop())
        side[right[0]] = 1
    edges = []
    for _ in range(m):
        u = rng.choice(left)
        v = rng.choice(right)
        if rng.random() < 0.5:
            u, v = v, u
        edges.append((u, v))
    return side, edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260719)

    # 01: basic valid bipartite
    c1 = (4, [(1, 2), (1, 3), (2, 4)])
    # 02: triangle odd cycle
    c2 = (3, [(1, 2), (1, 3), (2, 3)])
    # 03: single vertex / isolated vertices
    c3 = (1, [])
    # 04: multiple valid components (even cycle + tree + isolated)
    c4 = (10, [(1, 2), (2, 3), (3, 4), (4, 1), (5, 6), (5, 7), (7, 8)])
    # 05: multiple components with hidden 5-cycle at the end
    c5 = (12, [(1, 2), (2, 3), (3, 4), (4, 1), (5, 6), (8, 9), (9, 10), (10, 11), (11, 12), (12, 8)])
    # 06: star graph with duplicate edges
    e6 = [(1, i) for i in range(2, 51)] + [(1, 2), (2, 1), (1, 50), (50, 1)]
    c6 = (50, e6)
    # 07: long even cycle (n=1000)
    e7 = [(i, i + 1) for i in range(1, 1000)] + [(1000, 1)]
    rng.shuffle(e7)
    c7 = (1000, e7)
    # 08: large valid bipartite (n=2000, m=10000)
    _, e8 = make_bipartite(rng, 2000, 10000)
    c8 = (2000, e8)
    # 09: large bipartite + 1 conflict edge (n=2000, m=10000)
    side9, e9 = make_bipartite(rng, 2000, 9999)
    left9 = [i for i in range(1, 2001) if side9[i] == 0]
    e9.append((left9[0], left9[1]))
    rng.shuffle(e9)
    c9 = (2000, e9)
    # 10: multi-component large bipartite (10 components of 200)
    e10 = []
    for blk in range(10):
        base = blk * 200
        left = [base + i for i in range(1, 101)]
        right = [base + i for i in range(101, 201)]
        for _ in range(1000):
            u = rng.choice(left)
            v = rng.choice(right)
            e10.append((u, v))
    rng.shuffle(e10)
    c10 = (2000, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, edges))


if __name__ == "__main__":
    main()
