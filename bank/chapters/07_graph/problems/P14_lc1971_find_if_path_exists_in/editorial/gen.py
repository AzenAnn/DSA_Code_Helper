import os
import random
import sys


def format_query(n, s, t, edges):
    lines = [f"{n} {len(edges)} {s} {t}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260714)

    # 01: LC 1971 sample 1
    c1 = (3, 0, 2, [(0, 1), (1, 2), (2, 0)])

    # 02: LC 1971 sample 2
    c2 = (6, 0, 5, [(0, 1), (0, 2), (3, 5), (5, 4), (4, 3)])

    # 03: source == dest, m=0
    c3 = (1, 0, 0, [])

    # 04: m=0, source != dest
    c4 = (10, 3, 7, [])

    # 05: Two cliques of 20 separated
    e5 = []
    for u in range(20):
        for v in range(u + 1, 20):
            e5.append((u, v))
            e5.append((u + 20, v + 20))
    rng.shuffle(e5)
    c5 = (40, 5, 35, e5)

    # 06: Self loops and parallel edges connected
    c6 = (8, 0, 7, [(0, 0), (0, 1), (1, 0), (1, 2), (2, 2), (2, 5), (5, 7), (7, 7), (3, 4)])

    # 07: Long chain n=10000 connected
    perm7 = list(range(10000))
    rng.shuffle(perm7)
    e7 = [(perm7[i], perm7[i + 1]) for i in range(9999)]
    rng.shuffle(e7)
    c7 = (10000, perm7[0], perm7[-1], e7)

    # 08: Long chain broken in middle n=10000
    perm8 = list(range(10000))
    rng.shuffle(perm8)
    e8 = [(perm8[i], perm8[i + 1]) for i in range(9999) if i != 5000]
    rng.shuffle(e8)
    c8 = (10000, perm8[0], perm8[-1], e8)

    # 09: Large connected random graph n=15000, m=18000
    n9 = 15000
    e9 = [(rng.randint(max(0, i - 10), i - 1), i) for i in range(1, n9)]
    while len(e9) < 18000:
        e9.append((rng.randint(0, n9 - 1), rng.randint(0, n9 - 1)))
    rng.shuffle(e9)
    c9 = (n9, 123, 14567, e9)

    # 10: Large two-component disconnected graph n=15000, m=18000 (~195KB)
    n10 = 15000
    e10 = []
    for i in range(1, 7500):
        e10.append((rng.randint(max(0, i - 10), i - 1), i))
    for i in range(7501, 15000):
        e10.append((rng.randint(max(7500, i - 10), i - 1), i))
    while len(e10) < 18000:
        if rng.random() < 0.5:
            e10.append((rng.randint(0, 7499), rng.randint(0, 7499)))
        else:
            e10.append((rng.randint(7500, 14999), rng.randint(7500, 14999)))
    rng.shuffle(e10)
    c10 = (n10, 42, 14900, e10)

    for idx, (n, s, t, edges) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_query(n, s, t, edges))


if __name__ == "__main__":
    main()
