import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260702)

    # 01: Basic connected graph with parallel edge & self-loop
    e1 = [(1, 2, 1), (1, 3, 4), (2, 3, 2), (2, 4, 5), (3, 4, 3), (1, 2, 10), (3, 3, 0)]

    # 02: Disconnected graph (two components)
    e2 = [(1, 2, 100), (2, 3, 200), (1, 3, 50), (4, 5, 10)]

    # 03: Large-weight connected tree + extra heavier edges (tests long long overflow)
    n3 = 5000
    e3 = []
    for i in range(2, n3 + 1):
        p = rng.randint(1, i - 1)
        e3.append((p, i, rng.randint(500000000, 1000000000)))
    for _ in range(5000):
        u = rng.randint(1, n3)
        v = rng.randint(1, n3)
        e3.append((u, v, rng.randint(1, 1000000000)))
    rng.shuffle(e3)

    # 04: Large sparse graph (n=100000, m=200000)
    n4 = 100000
    e4 = []
    for i in range(2, n4 + 1):
        p = rng.randint(max(1, i - 50), i - 1)
        e4.append((p, i, rng.randint(1, 1000000000)))
    while len(e4) < 200000:
        u = rng.randint(1, n4)
        v = rng.randint(1, n4)
        e4.append((u, v, rng.randint(0, 1000000000)))
    rng.shuffle(e4)

    cases = [
        ("01", format_graph(4, e1)),
        ("02", format_graph(5, e2)),
        ("03", format_graph(n3, e3)),
        ("04", format_graph(n4, e4)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
