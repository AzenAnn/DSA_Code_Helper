import os
import random
import sys


def write_graph(out_dir: str, cid: str, n: int, edges: list[tuple[int, int]]) -> None:
    lines = [f"{n} {len(edges)}"]
    lines.extend(f"{u} {v}" for u, v in edges)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260005)

    # 01: classic sample (8 nodes, 9 edges)
    e01 = [(1, 2), (1, 3), (1, 4), (2, 5), (2, 6), (3, 7), (4, 7), (4, 8), (7, 8)]
    write_graph(out_dir, "01", 8, e01)

    # 02: minimal n=1, m=0
    write_graph(out_dir, "02", 1, [])

    # 03: node 1 isolated from other components (edges only among 2..8, plus edges into 1)
    e03 = [(2, 1), (3, 1), (2, 3), (3, 4), (4, 5), (5, 2), (6, 7), (7, 8)]
    write_graph(out_dir, "03", 8, e03)

    # 04: self-loops, heavy parallel edges, unsorted input
    e04 = [
        (1, 1), (1, 5), (1, 3), (1, 3), (1, 2), (1, 5),
        (2, 2), (2, 6), (2, 4), (2, 4), (3, 1), (3, 6),
        (4, 5), (5, 5), (5, 2), (6, 3), (7, 8), (8, 7),
    ]
    write_graph(out_dir, "04", 8, e04)

    # 05: strongly connected cyclic graph (n=20)
    n05 = 20
    e05 = []
    for i in range(1, n05 + 1):
        e05.append((i, i % n05 + 1))
        e05.append((i, (i + 2) % n05 + 1))
        e05.append((i, (i + 6) % n05 + 1))
    rng.shuffle(e05)
    write_graph(out_dir, "05", n05, e05)

    # 06: branching graph with deliberately reversed input edge order (n=40)
    n06 = 40
    e06 = []
    for i in range(1, 14):
        for c in range(3 * i + 1, min(n06, 3 * i + 3) + 1):
            e06.append((i, c))
    e06.extend([(1, 3), (1, 2), (2, 6), (2, 5), (2, 4), (3, 9), (3, 8), (3, 7)])
    # Add cross edges from smaller to larger and vice versa
    for _ in range(30):
        u = rng.randint(1, n06)
        v = rng.randint(1, n06)
        e06.append((u, v))
    e06.reverse()
    write_graph(out_dir, "06", n06, e06)

    # 07: dense small graph (n=60, m=1200)
    n07 = 60
    e07 = [(rng.randint(1, n07), rng.randint(1, n07)) for _ in range(1200)]
    write_graph(out_dir, "07", n07, e07)

    # 08: long directed chain with shuffled order (n=15000, m=14999)
    n08 = 15000
    order08 = [1] + list(range(2, n08 + 1))
    tail08 = order08[1:]
    rng.shuffle(tail08)
    order08[1:] = tail08
    e08 = [(order08[i], order08[i + 1]) for i in range(n08 - 1)]
    rng.shuffle(e08)
    write_graph(out_dir, "08", n08, e08)

    # 09: large sparse random graph with duplicates & self-loops (n=15000, m=20000)
    n09 = 15000
    e09 = []
    # Guarantee a large reachable backbone of ~12000 nodes
    backbone = [1] + rng.sample(range(2, n09 + 1), 11999)
    for i in range(1, len(backbone)):
        p = backbone[rng.randint(max(0, i - 50), i - 1)]
        e09.append((p, backbone[i]))
    while len(e09) < 20000:
        if rng.random() < 0.05:
            u = rng.randint(1, n09)
            e09.append((u, u))
        elif rng.random() < 0.1 and e09:
            e09.append(e09[rng.randrange(len(e09))])
        else:
            e09.append((rng.randint(1, n09), rng.randint(1, n09)))
    rng.shuffle(e09)
    write_graph(out_dir, "09", n09, e09)

    # 10: large layered graph + back edges (n=16000, m=20000)
    n10 = 16000
    layers = [[1]]
    cur = 2
    while cur <= n10:
        sz = min(n10 - cur + 1, rng.randint(50, 200))
        layer = list(range(cur, cur + sz))
        rng.shuffle(layer)
        layers.append(layer)
        cur += sz
    e10 = []
    for li in range(1, len(layers)):
        prev = layers[li - 1]
        for v in layers[li]:
            u = rng.choice(prev)
            e10.append((u, v))
    while len(e10) < 20000:
        li = rng.randrange(len(layers))
        lj = rng.randrange(len(layers))
        e10.append((rng.choice(layers[li]), rng.choice(layers[lj])))
    rng.shuffle(e10)
    write_graph(out_dir, "10", n10, e10)


if __name__ == "__main__":
    main()
