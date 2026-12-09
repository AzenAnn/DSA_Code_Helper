import os
import random
import sys


def format_edges(n, edges):
    lines = [str(n)]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def permute_tree(rng, n, edges):
    perm = list(range(n))
    rng.shuffle(perm)
    out = []
    for u, v in edges:
        a, b = perm[u], perm[v]
        if rng.random() < 0.5:
            a, b = b, a
        out.append((a, b))
    rng.shuffle(out)
    return out


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260655)

    # 01: LC 1245 sample 2
    c1 = (6, [(0, 1), (1, 2), (2, 3), (1, 4), (4, 5)])

    # 02: Single node
    c2 = (1, [])

    # 03: Two nodes
    c3 = (2, [(0, 1)])

    # 04: Star tree n=3000
    c4 = (3000, permute_tree(rng, 3000, [(0, i) for i in range(1, 3000)]))

    # 05: Double star (diameter 3) n=4000
    e5 = [(0, 1)]
    for i in range(2, 2001):
        e5.append((0, i))
    for i in range(2001, 4000):
        e5.append((1, i))
    c5 = (4000, permute_tree(rng, 4000, e5))

    # 06: Full binary tree n=1023
    e6 = [((i - 1) // 2, i) for i in range(1, 1023)]
    c6 = (1023, permute_tree(rng, 1023, e6))

    # 07: Diameter does NOT pass through node 0: node 0 attached to midpoint of a 1900-chain
    e7 = [(i, i + 1) for i in range(1, 1900)]
    e7.append((0, 950))
    for i in range(1901, 2000):
        e7.append((rng.randint(1, 1900), i))
    c7 = (2000, e7)

    # 08: Pure chain n=10000
    e8 = [(i, i + 1) for i in range(9999)]
    c8 = (10000, permute_tree(rng, 10000, e8))

    # 09: Caterpillar tree n=8000 (spine 3000 + legs 5000)
    e9 = [(i, i + 1) for i in range(2999)]
    for i in range(3000, 8000):
        e9.append((rng.randint(0, 2999), i))
    c9 = (8000, permute_tree(rng, 8000, e9))

    # 10: Random tree n=10000
    e10 = [(rng.randint(0, i - 1), i) for i in range(1, 10000)]
    c10 = (10000, permute_tree(rng, 10000, e10))

    for idx, (n, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_edges(n, edges))


if __name__ == "__main__":
    main()
