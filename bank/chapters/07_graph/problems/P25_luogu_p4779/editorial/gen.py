import os
import random
import sys


def fmt(n: int, s: int, edges: list[tuple[int, int, int]]) -> str:
    lines = [f"{n} {len(edges)} {s}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260725)

    # 01: sample
    c1 = (4, 1, [(1, 2, 2), (2, 3, 2), (2, 4, 1), (1, 3, 5), (3, 4, 3), (1, 4, 4)])
    # 02: non-1 source & small
    c2 = (5, 3, [(3, 1, 4), (1, 2, 2), (3, 4, 1), (4, 5, 3), (5, 2, 1)])
    # 03: parallel edges, self loops, zero weights
    c3 = (6, 1, [(1, 2, 0), (1, 2, 5), (2, 2, 0), (2, 3, 0), (3, 4, 7), (3, 4, 2), (4, 5, 0), (5, 6, 3), (1, 6, 100)])
    # 04: cascading relaxations (many stale heap entries)
    e4 = []
    for i in range(2, 201):
        e4.append((1, i, (202 - i) * 1000))
    for i in range(2, 200):
        e4.append((i, i + 1, 1))
    c4 = (200, 1, e4)
    # 05: 50x50 grid (n=2500, m=4900)
    R, C = 50, 50
    e5 = []
    for r in range(R):
        for c in range(C):
            u = r * C + c + 1
            if c + 1 < C:
                e5.append((u, u + 1, rng.randint(1, 200)))
            if r + 1 < R:
                e5.append((u, u + C, rng.randint(1, 200)))
    rng.shuffle(e5)
    c5 = (R * C, 1, e5)
    # 06: star + layered DAG n=3000, m=8000
    e6 = [(1, i, rng.randint(1000, 5000)) for i in range(2, 3001)]
    while len(e6) < 8000:
        u = rng.randint(2, 2999)
        v = rng.randint(u + 1, 3000)
        e6.append((u, v, rng.randint(1, 500)))
    rng.shuffle(e6)
    c6 = (3000, 1, e6)
    # 07: large edge weights up to ~9e8
    e7 = [(i, i + 1, 9_000_000) for i in range(1, 100)]
    for i in range(1, 90, 5):
        e7.append((i, i + 10, 85_000_000))
    c7 = (100, 1, e7)
    # 08: layered anti-SPFA chain n=6000, m=11000
    e8 = []
    for i in range(1, 6000):
        e8.append((i, i + 1, rng.randint(1, 50)))
    for i in range(1, 5998):
        if len(e8) < 11000:
            e8.append((i, i + 2, rng.randint(1, 10000)))
    rng.shuffle(e8)
    c8 = (6000, 1, e8)
    # 09: random sparse connected n=8000, m=11000
    perm9 = list(range(1, 8001))
    rng.shuffle(perm9)
    s9 = perm9[0]
    e9 = [(perm9[rng.randint(max(0, i - 20), i - 1)], perm9[i], rng.randint(1, 3000)) for i in range(1, 8000)]
    while len(e9) < 11000:
        e9.append((rng.randint(1, 8000), rng.randint(1, 8000), rng.randint(0, 10000)))
    rng.shuffle(e9)
    c9 = (8000, s9, e9)
    # 10: stress n=10000, m=11500
    perm10 = list(range(1, 10001))
    rng.shuffle(perm10)
    s10 = perm10[0]
    e10 = [(perm10[rng.randint(max(0, i - 25), i - 1)], perm10[i], rng.randint(1, 2000)) for i in range(1, 10000)]
    while len(e10) < 11500:
        e10.append((rng.randint(1, 10000), rng.randint(1, 10000), rng.randint(0, 5000)))
    rng.shuffle(e10)
    c10 = (10000, s10, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, s, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, s, edges))


if __name__ == "__main__":
    main()
