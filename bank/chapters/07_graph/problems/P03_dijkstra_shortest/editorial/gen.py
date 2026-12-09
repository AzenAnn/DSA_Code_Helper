import os
import random
import sys


def format_graph(n: int, s: int, edges) -> str:
    lines = [f"{n} {len(edges)} {s}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260703)

    # 01: Basic directed graph with cycle, parallel edge, zero-weight edge, unreachable node
    c1 = (5, 1, [
        (1, 2, 2), (1, 3, 5), (2, 3, 1), (2, 4, 6),
        (3, 4, 2), (4, 2, 1), (1, 2, 10), (3, 3, 0),
    ])

    # 02: Non-1 source, disconnected + zero-weight chain
    c2 = (6, 3, [
        (3, 1, 0), (1, 4, 0), (4, 2, 1000000000), (5, 6, 7),
    ])

    # 03: Zero edges (only source reachable with dist 0, others -1)
    c3 = (5, 4, [])

    # 04: Many parallel edges & self-loops + outdated heap entries
    e4 = []
    for w in [100, 90, 80, 70, 60, 50, 40, 30, 20, 10]:
        e4.append((1, 2, w))
    for w in [50, 45, 40, 35, 30, 5]:
        e4.append((2, 3, w))
    e4.extend([(1, 1, 0), (2, 2, 5), (3, 4, 7), (1, 4, 25), (4, 1, 1)])
    c4 = (5, 1, e4)

    # 05: Zero-weight cycles & zero-weight shortcuts
    e5 = [
        (1, 2, 0), (2, 3, 0), (3, 1, 0),
        (2, 4, 5), (3, 4, 0), (4, 5, 0), (5, 4, 0),
        (5, 6, 12), (1, 6, 100),
    ]
    c5 = (7, 1, e5)

    # 06: Long path overflow test (2000 edges * 10^9 = 2*10^12)
    e6 = [(i, i + 1, 1_000_000_000) for i in range(1, 2001)]
    e6.append((1, 50, 999_999_999))
    e6.append((100, 101, 500_000_000))
    c6 = (2005, 1, e6)

    # 07: 40x40 grid with bidirectional edges (1600 nodes, ~6240 edges)
    g = 40
    e7 = []
    for r in range(g):
        for c in range(g):
            u = r * g + c + 1
            if c + 1 < g:
                v = r * g + (c + 1) + 1
                e7.append((u, v, rng.randint(1, 500)))
                e7.append((v, u, rng.randint(1, 500)))
            if r + 1 < g:
                v = (r + 1) * g + c + 1
                e7.append((u, v, rng.randint(1, 500)))
                e7.append((v, u, rng.randint(1, 500)))
    c7 = (g * g, 1, e7)

    # 08: Non-1 source s=8000 with reverse backbone (n=8000, m=13000)
    n8 = 8000
    e8 = []
    for i in range(n8, 10, -1):
        step = rng.randint(1, min(4, i - 10))
        e8.append((i, i - step, rng.randint(0, 999)))
    while len(e8) < 13000:
        u = rng.randint(1, n8)
        v = rng.randint(1, n8)
        e8.append((u, v, rng.randint(0, 999)))
    rng.shuffle(e8)
    c8 = (n8, n8, e8)

    # 09: Large full-weight overflow stress (n=6000, m=10000, ~210KB)
    n9 = 6000
    e9 = []
    for i in range(1, n9 - 20):
        step = rng.randint(1, min(3, n9 - 20 - i))
        e9.append((i, i + step, rng.randint(100_000_000, 1_000_000_000)))
    while len(e9) < 10000:
        u = rng.randint(1, n9 - 10)
        v = rng.randint(1, n9 - 10)
        e9.append((u, v, rng.randint(0, 1_000_000_000)))
    rng.shuffle(e9)
    c9 = (n9, 1, e9)

    # 10: Large sparse directed graph heap-Dijkstra stress (n=10000, m=15000, ~220KB)
    n10 = 10000
    e10 = []
    for i in range(1, n10 - 30):
        step = rng.randint(1, min(5, n10 - 30 - i))
        e10.append((i, i + step, rng.randint(0, 999)))
    while len(e10) < 15000:
        u = rng.randint(1, n10 - 15)
        v = rng.randint(1, n10 - 15)
        e10.append((u, v, rng.randint(0, 999)))
    rng.shuffle(e10)
    c10 = (n10, 1, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, s, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_graph(n, s, edges))


if __name__ == "__main__":
    main()
