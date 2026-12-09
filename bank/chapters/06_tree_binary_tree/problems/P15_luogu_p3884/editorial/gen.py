import os
import random
import sys


def fmt_tree(n: int, edges, x: int, y: int) -> str:
    lines = [str(n)]
    for u, v in edges:
        lines.append(f"{u} {v}")
    lines.append(f"{x} {y}")
    return "\n".join(lines) + "\n"


def gen_random_binary_tree(rng: random.Random, n: int):
    # Relabel non-root nodes randomly so node ids aren't trivially topological
    perm = [1] + rng.sample(range(2, n + 1), n - 1)
    deg = {1: 0}
    avail = [1]
    edges = []
    for i in range(1, n):
        v = perm[i]
        u = rng.choice(avail)
        edges.append((u, v))
        deg[u] += 1
        if deg[u] == 2:
            avail.remove(u)
        deg[v] = 0
        avail.append(v)
    rng.shuffle(edges)
    return edges


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260615)

    # 01: official sample
    c01 = fmt_tree(
        10,
        [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6), (3, 7), (5, 8), (5, 9), (6, 10)],
        8,
        6,
    )
    # 02: n=1
    c02 = fmt_tree(1, [], 1, 1)
    # 03: x == y
    e03 = [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6), (3, 7)]
    c03 = fmt_tree(7, e03, 5, 5)
    # 04: x is ancestor of y (purely down)
    e04 = [(i, i + 1) for i in range(1, 15)] + [(3, 16), (5, 17), (8, 18)]
    c04 = fmt_tree(18, e04, 2, 15)
    # 05: y is ancestor of x (purely up)
    c05 = fmt_tree(18, e04, 15, 2)
    # 06: chain of 50
    e06 = [(i, i + 1) for i in range(1, 50)]
    c06 = fmt_tree(50, e06, 50, 1)
    # 07: perfect binary tree n=63
    e07 = []
    for i in range(1, 32):
        e07.append((i, 2 * i))
        e07.append((i, 2 * i + 1))
    c07 = fmt_tree(63, e07, 32, 63)
    # 08: wide middle level + tail, n=70, shuffled edges
    e08 = []
    for i in range(1, 32):
        e08.append((i, 2 * i))
        e08.append((i, 2 * i + 1))
    cur = 32
    for nxt in range(64, 71):
        e08.append((cur, nxt))
        cur = nxt
    rng.shuffle(e08)
    c08 = fmt_tree(70, e08, 70, 55)
    # 09: random binary tree n=100
    e09 = gen_random_binary_tree(rng, 100)
    c09 = fmt_tree(100, e09, 97, 42)
    # 10: random binary tree n=100, deep query
    e10 = gen_random_binary_tree(rng, 100)
    c10 = fmt_tree(100, e10, 88, 99)

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
