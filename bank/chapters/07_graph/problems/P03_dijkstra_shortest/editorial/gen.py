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
    e1 = [
        (1, 2, 2),
        (1, 3, 5),
        (2, 3, 1),
        (2, 4, 6),
        (3, 4, 2),
        (4, 2, 1),
        (1, 2, 10),
        (3, 3, 0),
    ]

    # 02: Non-1 source, disconnected + zero-weight chain
    e2 = [
        (3, 1, 0),
        (1, 4, 0),
        (4, 2, 1000000000),
        (5, 6, 7),
    ]

    # 03: Long path overflow test (long long required: 2000 edges * 10^9 = 2*10^12)
    n3 = 2005
    e3 = []
    for i in range(1, 2001):
        e3.append((i, i + 1, 1000000000))
    # Add a few shortcut & parallel edges
    e3.append((1, 50, 999999999))
    e3.append((100, 101, 500000000))
    # Nodes 2002..2005 unreachable from 1

    # 04: Large sparse directed graph (n=100000, m=200000)
    n4 = 100000
    e4 = []
    # Backbone to ensure many reachable nodes with multi-hop relaxations
    for i in range(1, n4 - 50):
        step = rng.randint(1, min(5, n4 - 50 - i + 1))
        e4.append((i, i + step, rng.randint(0, 1000000)))
    while len(e4) < 200000:
        u = rng.randint(1, n4 - 20)
        v = rng.randint(1, n4 - 20)
        e4.append((u, v, rng.randint(0, 1000000000)))
    rng.shuffle(e4)

    cases = [
        ("01", format_graph(5, 1, e1)),
        ("02", format_graph(6, 3, e2)),
        ("03", format_graph(n3, 1, e3)),
        ("04", format_graph(n4, 1, e4)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
