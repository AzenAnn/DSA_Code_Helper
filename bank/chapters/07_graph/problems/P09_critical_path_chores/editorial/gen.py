import os
import random
import sys


def format_case(times, edges) -> str:
    n = len(times)
    lines = [
        f"{n} {len(edges)}",
        " ".join(str(x) for x in times),
    ]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def make_shuffled_dag(rng: random.Random, n: int, m: int, max_t: int, min_t: int = 1):
    order = list(range(1, n + 1))
    rng.shuffle(order)
    times = [rng.randint(min_t, max_t) for _ in range(n)]
    edges = []
    # Add a partial forward backbone so paths are non-trivial
    for i in range(n - 1):
        if rng.random() < 0.65 and len(edges) < m:
            step = rng.randint(1, min(15, n - 1 - i))
            edges.append((order[i], order[i + step]))
    while len(edges) < m:
        a = rng.randrange(n - 1)
        b = rng.randint(a + 1, min(n - 1, a + 200))
        edges.append((order[a], order[b]))
    rng.shuffle(edges)
    return times, edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260709)

    # 01: Classic Luogu P1113 7-chore example
    t1 = [5, 2, 3, 6, 1, 8, 4]
    e1 = [(1, 2), (2, 3), (1, 4), (2, 5), (4, 5), (2, 6), (4, 6), (5, 7), (6, 7)]
    c1 = format_case(t1, e1)

    # 02: Single chore, no dependencies
    c2 = format_case([1000000000], [])

    # 03: Completely parallel (m = 0), answer is max(t)
    c3 = format_case([12, 99, 45, 7, 100, 88, 33, 64, 19, 50], [])

    # 04: Pure serial chain in reverse numbering (10 -> 9 -> ... -> 1)
    t4 = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    e4 = [(i + 1, i) for i in range(1, 10)]
    c4 = format_case(t4, e4)

    # 05: Duplicate edges + disconnected components
    t5 = [4, 7, 3, 9, 2, 5, 11, 6, 8, 1]
    e5 = [
        (1, 2), (1, 2), (2, 3), (2, 3), (1, 3),
        (5, 4), (6, 4), (4, 7), (4, 7),
        (9, 8), (8, 10),
    ]
    c5 = format_case(t5, e5)

    # 06: Shuffled multi-layer diamond with critical path switching branches
    n6 = 60
    order6 = list(range(1, n6 + 1))
    rng.shuffle(order6)
    t6 = [rng.randint(1, 100) for _ in range(n6)]
    e6 = []
    # Layers of 3 nodes each
    for layer in range(0, n6 - 3, 3):
        for a in range(3):
            for b in range(3):
                e6.append((order6[layer + a], order6[layer + 3 + b]))
    rng.shuffle(e6)
    c6 = format_case(t6, e6)

    # 07: Long chain with huge durations (tests 64-bit long long, sum ~ 4e12)
    n7 = 5000
    order7 = list(range(1, n7 + 1))
    rng.shuffle(order7)
    t7 = [rng.randint(700000000, 1000000000) for _ in range(n7)]
    e7 = [(order7[i], order7[i + 1]) for i in range(n7 - 1)]
    # Add some skip edges that don't create cycles
    for _ in range(2000):
        a = rng.randrange(n7 - 2)
        b = rng.randint(a + 2, min(n7 - 1, a + 50))
        e7.append((order7[a], order7[b]))
    rng.shuffle(e7)
    c7 = format_case(t7, e7)

    # 08: Medium shuffled random DAG (n=2000, m=8000)
    t8, e8 = make_shuffled_dag(rng, 2000, 8000, 100000)
    c8 = format_case(t8, e8)

    # 09: Multiple independent complex sub-projects (n=6000, m=12000)
    n9 = 6000
    t9 = [rng.randint(1, 1000000) for _ in range(n9)]
    e9 = []
    for block in range(3):
        offset = block * 2000
        ord_b = list(range(offset + 1, offset + 2001))
        rng.shuffle(ord_b)
        for i in range(1999):
            if rng.random() < 0.7:
                e9.append((ord_b[i], ord_b[i + 1]))
        for _ in range(2600):
            a = rng.randrange(1999)
            b = rng.randint(a + 1, min(1999, a + 80))
            e9.append((ord_b[a], ord_b[b]))
    rng.shuffle(e9)
    c9 = format_case(t9, e9)

    # 10: Large stress DAG (n=12000, m=15000, <= 240 KB)
    t10, e10 = make_shuffled_dag(rng, 12000, 15000, 50000)
    c10 = format_case(t10, e10)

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
