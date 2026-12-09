import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for a, b in edges:
        lines.append(f"{a} {b}")
    return "\n".join(lines) + "\n"


def make_simple_dag(rng: random.Random, n: int, target_m: int, max_span: int):
    order = list(range(1, n + 1))
    rng.shuffle(order)
    edge_set = set()
    # Add some backbone links so paths can be deep
    for i in range(n - 1):
        if rng.random() < 0.7 and len(edge_set) < target_m:
            step = rng.randint(1, min(10, n - 1 - i))
            edge_set.add((order[i], order[i + step]))
    attempts = 0
    while len(edge_set) < target_m and attempts < target_m * 5:
        attempts += 1
        a = rng.randrange(n - 1)
        b = rng.randint(a + 1, min(n - 1, a + max_span))
        edge_set.add((order[a], order[b]))
    edges = list(edge_set)
    rng.shuffle(edges)
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260710)

    # 01: Classic Luogu P4017 5-node 7-edge example
    c1 = format_graph(5, [(1, 2), (1, 3), (2, 3), (3, 5), (2, 5), (4, 5), (3, 4)])

    # 02: Single species boundary
    c2 = format_graph(1, [])

    # 03: All isolated species (m=0 -> answer is n)
    c3 = format_graph(7, [])

    # 04: Pure single chain in reversed numbering (10 -> 9 -> ... -> 1)
    c4 = format_graph(10, [(i + 1, i) for i in range(1, 10)])

    # 05: Multiple sources, multiple sinks, disconnected sub-webs
    e5 = [
        # Web 1: sources 1, 2 -> mid 3, 4 -> sinks 5, 6
        (1, 3), (1, 4), (2, 3), (2, 4), (3, 5), (3, 6), (4, 5), (4, 6),
        # Web 2: reversed IDs: source 10 -> 9, 8 -> sink 7
        (10, 9), (10, 8), (9, 7), (8, 7), (9, 8),
    ]
    c5 = format_graph(10, e5)

    # 06: Shuffled layered food web (tests topological order independence)
    n6 = 40
    ord6 = list(range(1, n6 + 1))
    rng.shuffle(ord6)
    e6 = []
    # 10 layers of 4 nodes each
    for l in range(9):
        for i in range(4):
            for j in range(4):
                if (i + j) % 2 == 0 or i == j:
                    e6.append((ord6[l * 4 + i], ord6[(l + 1) * 4 + j]))
    rng.shuffle(e6)
    c6 = format_graph(n6, e6)

    # 07: Exponential path count testing modulo 80112002 (35 diamond layers -> 2^35 mod MOD)
    n7 = 1 + 35 * 3
    ord7 = list(range(1, n7 + 1))
    rng.shuffle(ord7)
    e7 = []
    cur = 0
    nxt = 1
    for _ in range(35):
        a, b, c = nxt, nxt + 1, nxt + 2
        nxt += 3
        e7.extend([
            (ord7[cur], ord7[a]),
            (ord7[cur], ord7[b]),
            (ord7[a], ord7[c]),
            (ord7[b], ord7[c]),
        ])
        cur = c
    rng.shuffle(e7)
    c7 = format_graph(n7, e7)

    # 08: Dense complete layered DAG (20 layers x 15 nodes = 300 nodes, ~4275 edges)
    n8 = 300
    ord8 = list(range(1, n8 + 1))
    rng.shuffle(ord8)
    e8 = []
    for l in range(19):
        for i in range(15):
            for j in range(15):
                e8.append((ord8[l * 15 + i], ord8[(l + 1) * 15 + j]))
    rng.shuffle(e8)
    c8 = format_graph(n8, e8)

    # 09: Medium-large shuffled random DAG (n=2000, m=15000)
    e9 = make_simple_dag(rng, 2000, 15000, 120)
    c9 = format_graph(2000, e9)

    # 10: Max-scale stress DAG (n=5000, m=22000, <= 230 KB)
    e10 = make_simple_dag(rng, 5000, 22000, 150)
    c10 = format_graph(5000, e10)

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
