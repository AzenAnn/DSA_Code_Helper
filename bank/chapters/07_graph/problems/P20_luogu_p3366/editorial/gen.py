import os
import random
import sys


def fmt(n: int, edges: list[tuple[int, int, int]]) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260720)

    # 01: basic with parallel edges & self-loop
    c1 = (4, [(1, 2, 2), (1, 3, 2), (1, 4, 3), (2, 3, 4), (3, 4, 3), (1, 2, 10), (2, 2, 1)])
    # 02: disconnected
    c2 = (5, [(1, 2, 3), (2, 3, 4), (1, 3, 2), (4, 5, 7)])
    # 03: single vertex
    c3 = (1, [])
    # 04: equal weights
    c4 = (10, [(i, i + 1, 5) for i in range(1, 10)] + [(1, 10, 5), (2, 8, 5), (3, 7, 5)])
    # 05: clique on 1..15 + isolated 16 -> orz
    e5 = [(u, v, rng.randint(1, 100)) for u in range(1, 16) for v in range(u + 1, 16)]
    c5 = (16, e5)
    # 06: dense small graph N=80
    e6 = []
    for u in range(1, 81):
        for v in range(u + 1, 81):
            if rng.random() < 0.7:
                e6.append((u, v, rng.randint(1, 10000)))
    rng.shuffle(e6)
    c6 = (80, e6)
    # 07: long chain + shortcuts N=2000, M=6000
    e7 = [(i, i + 1, rng.randint(1, 200)) for i in range(1, 2000)]
    while len(e7) < 6000:
        e7.append((rng.randint(1, 2000), rng.randint(1, 2000), rng.randint(1, 10000)))
    rng.shuffle(e7)
    c7 = (2000, e7)
    # 08: large disconnected 2 components N=5000, M=10000 -> orz
    e8 = []
    for i in range(2, 2501):
        e8.append((rng.randint(max(1, i - 15), i - 1), i, rng.randint(1, 5000)))
    for i in range(2502, 5001):
        e8.append((rng.randint(max(2501, i - 15), i - 1), i, rng.randint(1, 5000)))
    while len(e8) < 10000:
        if rng.random() < 0.5:
            e8.append((rng.randint(1, 2500), rng.randint(1, 2500), rng.randint(1, 10000)))
        else:
            e8.append((rng.randint(2501, 5000), rng.randint(2501, 5000), rng.randint(1, 10000)))
    rng.shuffle(e8)
    c8 = (5000, e8)
    # 09: large high-weight connected N=5000, M=12000
    e9 = [(rng.randint(max(1, i - 25), i - 1), i, rng.randint(5000, 10000)) for i in range(2, 5001)]
    while len(e9) < 12000:
        e9.append((rng.randint(1, 5000), rng.randint(1, 5000), rng.randint(1, 10000)))
    rng.shuffle(e9)
    c9 = (5000, e9)
    # 10: large sparse stress N=5000, M=12500
    e10 = [(rng.randint(max(1, i - 40), i - 1), i, rng.randint(1, 9999)) for i in range(2, 5001)]
    while len(e10) < 12500:
        e10.append((rng.randint(1, 5000), rng.randint(1, 5000), rng.randint(1, 10000)))
    rng.shuffle(e10)
    c10 = (5000, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, edges))


if __name__ == "__main__":
    main()
