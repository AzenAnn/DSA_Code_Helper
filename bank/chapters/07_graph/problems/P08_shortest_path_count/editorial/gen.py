import os
import random
import sys


def format_graph(n: int, edges) -> str:
    lines = [f"{n} {len(edges)}"]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260708)

    # 01: Classic 5-node 7-edge graph
    c1 = format_graph(5, [(1, 2), (1, 3), (2, 4), (3, 4), (2, 3), (4, 5), (4, 5)])

    # 02: Single vertex, no edges
    c2 = format_graph(1, [])

    # 03: Disconnected graph (unreachable nodes get 0)
    c3 = format_graph(10, [
        (1, 2), (1, 3), (2, 4), (3, 4),
        (5, 6), (6, 7), (7, 5), (8, 9),
    ])

    # 04: Heavy parallel edges and self-loops
    e4 = [
        (1, 1), (1, 1), (2, 2), (3, 3),
        (1, 2), (1, 2), (1, 2),
        (1, 3), (1, 3),
        (2, 4), (2, 4), (3, 4), (3, 4), (3, 4),
        (4, 5), (4, 5), (2, 3), (4, 4),
    ]
    c4 = format_graph(6, e4)

    # 05: Chain of 30 diamonds (2^30 paths -> tests modulo 100003)
    # Nodes: 1, then each layer i=0..29 has two mid nodes and one join node
    e5 = []
    cur = 1
    nxt = 2
    for _ in range(30):
        a, b, c = nxt, nxt + 1, nxt + 2
        nxt += 3
        e5.extend([(cur, a), (cur, b), (a, c), (b, c)])
        cur = c
    rng.shuffle(e5)
    c5 = format_graph(nxt - 1, e5)

    # 06: Layered complete bipartite cascade (very high path counts + same-layer edges)
    layers = [[1]]
    nid = 2
    for _ in range(15):
        layer = list(range(nid, nid + 8))
        nid += 8
        layers.append(layer)
    e6 = []
    for i in range(len(layers) - 1):
        for u in layers[i]:
            for v in layers[i + 1]:
                e6.append((u, v))
        # Add some same-layer edges (should NOT affect shortest paths)
        for j in range(len(layers[i + 1]) - 1):
            if rng.random() < 0.5:
                e6.append((layers[i + 1][j], layers[i + 1][j + 1]))
    rng.shuffle(e6)
    c6 = format_graph(nid - 1, e6)

    # 07: 30 x 30 grid graph (shortest path counts are binomial coefficients mod 100003)
    R, C = 30, 30
    e7 = []
    for r in range(R):
        for c in range(C):
            u = r * C + c + 1
            if r + 1 < R:
                e7.append((u, (r + 1) * C + c + 1))
            if c + 1 < C:
                e7.append((u, r * C + (c + 1) + 1))
    rng.shuffle(e7)
    c7 = format_graph(R * C, e7)

    # 08: Long chain with parallel branches and shortcuts (n=12000)
    n8 = 12000
    e8 = []
    for i in range(1, n8):
        e8.append((i, i + 1))
    # Add diamond bypasses every 3 steps and a few long shortcuts
    for i in range(1, n8 - 2, 3):
        e8.append((i, i + 2))
    for _ in range(3000):
        u = rng.randint(1, n8)
        v = rng.randint(1, n8)
        e8.append((u, v))
    rng.shuffle(e8)
    c8 = format_graph(n8, e8)

    # 09: Medium random sparse graph with disconnected component
    n9 = 6000
    e9 = []
    # Main component 1..5000
    for i in range(2, 5001):
        e9.append((rng.randint(1, i - 1), i))
    for _ in range(9000):
        e9.append((rng.randint(1, 5000), rng.randint(1, 5000)))
    # Disconnected component 5001..6000
    for _ in range(1500):
        e9.append((rng.randint(5001, 6000), rng.randint(5001, 6000)))
    rng.shuffle(e9)
    c9 = format_graph(n9, e9)

    # 10: Large stress test (n=15000, m=19000, <= 240 KB)
    n10 = 15000
    e10 = []
    # Layered random DAG-like undirected backbone so many equal-length shortest paths exist
    bucket_size = 50
    num_buckets = n10 // bucket_size
    for b in range(num_buckets - 1):
        l1 = b * bucket_size + 1
        l2 = (b + 1) * bucket_size + 1
        for k in range(bucket_size):
            u = l1 + k
            v1 = l2 + k
            v2 = l2 + ((k + 1) % bucket_size)
            e10.append((u, v1))
            if len(e10) < 18500 and (k % 4 == 0):
                e10.append((u, v2))
    # Connect vertex 1 to first bucket
    for k in range(1, bucket_size):
        e10.append((1, 1 + k))
    while len(e10) < 19000:
        e10.append((rng.randint(1, n10), rng.randint(1, n10)))
    e10 = e10[:19000]
    rng.shuffle(e10)
    c10 = format_graph(n10, e10)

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
