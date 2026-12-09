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
    rng = random.Random(20260723)

    # 01: basic
    c1 = (4, 1, [(1, 2, 2), (2, 3, 2), (2, 4, 1), (1, 3, 5), (3, 4, 3), (1, 4, 4)])
    # 02: unreachable vertices
    c2 = (6, 2, [(2, 3, 5), (3, 5, 4), (1, 2, 1), (4, 6, 3)])
    # 03: single vertex
    c3 = (1, 1, [])
    # 04: zero weights, parallel edges, self-loops
    c4 = (6, 3, [(3, 1, 0), (1, 2, 0), (2, 4, 5), (2, 4, 2), (2, 4, 9), (4, 4, 0), (4, 5, 1), (3, 5, 10)])
    # 05: directed cycles & reverse edges
    c5 = (7, 4, [(4, 2, 3), (2, 1, 4), (1, 4, 1), (2, 5, 2), (5, 6, 1), (6, 2, 1), (7, 4, 1), (3, 6, 2)])
    # 06: repeated relaxations
    e6 = []
    for i in range(2, 51):
        e6.append((1, i, 10000 - i * 100))
    for i in range(2, 50):
        e6.append((i, i + 1, 10))
    c6 = (50, 1, e6)
    # 07: large edge weights (reachable sum <= 1e9)
    e7 = [(i, i + 1, 9_000_000) for i in range(1, 100)]
    e7.append((1, 50, 400_000_000))
    e7.append((50, 100, 400_000_000))
    c7 = (100, 1, e7)
    # 08: large half-unreachable n=5000, m=10000
    e8 = [(rng.randint(max(1, i - 15), i - 1), i, rng.randint(1, 5000)) for i in range(2, 2501)]
    while len(e8) < 10000:
        if rng.random() < 0.7:
            e8.append((rng.randint(1, 2500), rng.randint(1, 2500), rng.randint(0, 10000)))
        else:
            e8.append((rng.randint(2501, 5000), rng.randint(2501, 5000), rng.randint(0, 10000)))
    rng.shuffle(e8)
    c8 = (5000, 1, e8)
    # 09: long chain + shortcuts n=4000, m=11000
    e9 = [(i, i + 1, rng.randint(1, 500)) for i in range(1, 4000)]
    while len(e9) < 11000:
        u = rng.randint(1, 4000)
        v = rng.randint(1, 4000)
        e9.append((u, v, rng.randint(0, 10000)))
    rng.shuffle(e9)
    c9 = (4000, 1, e9)
    # 10: stress n=5000, m=11500, s=1234
    order = list(range(1, 5001))
    rng.shuffle(order)
    s10 = order[0]
    e10 = [(order[rng.randint(max(0, i - 30), i - 1)], order[i], rng.randint(1, 5000)) for i in range(1, 5000)]
    while len(e10) < 11500:
        e10.append((rng.randint(1, 5000), rng.randint(1, 5000), rng.randint(0, 50000)))
    rng.shuffle(e10)
    c10 = (5000, s10, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, s, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, s, edges))


if __name__ == "__main__":
    main()
