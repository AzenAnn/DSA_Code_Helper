import os
import random
import sys


def fmt(n: int, k: int, edges: list[tuple[int, int, int]]) -> str:
    lines = [f"{n} {len(edges)} {k}"]
    for u, v, w in edges:
        lines.append(f"{u} {v} {w}")
    return "\n".join(lines) + "\n"


def gen_unique_edges(rng: random.Random, n: int, m: int, base: list[tuple[int, int, int]], forbid_dst=None) -> list[tuple[int, int, int]]:
    used = {(u, v) for u, v, _ in base}
    edges = list(base)
    while len(edges) < m:
        u = rng.randint(1, n)
        v = rng.randint(1, n)
        if u == v or (u, v) in used:
            continue
        if forbid_dst is not None and v == forbid_dst:
            continue
        used.add((u, v))
        edges.append((u, v, rng.randint(0, 100)))
    rng.shuffle(edges)
    return edges


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260724)

    c1 = (4, 2, [(2, 1, 1), (2, 3, 1), (3, 4, 1)])
    c2 = (2, 2, [(1, 2, 1)])
    c3 = (1, 1, [])
    c4 = (6, 1, [(1, 2, 0), (2, 3, 0), (3, 4, 0), (4, 5, 0), (5, 6, 0), (1, 6, 50)])
    c5 = (6, 1, [(1, 2, 10), (1, 3, 2), (3, 2, 3), (2, 4, 4), (4, 3, 1), (4, 5, 5), (2, 6, 20), (5, 6, 2)])
    # 06: 1..19 connected, node 20 unreachable
    e6 = [(i, i + 1, rng.randint(1, 20)) for i in range(1, 19)] + [(20, 1, 1), (20, 5, 2)]
    c6 = (20, 1, e6)
    # 07: n=50, m=1500
    base7 = [(rng.randint(1, i - 1), i, rng.randint(1, 100)) for i in range(2, 51)]
    c7 = (50, 1, gen_unique_edges(rng, 50, 1500, base7))
    # 08: long chain 1->2->...->100 + dense reverse edges
    base8 = [(i, i + 1, rng.randint(50, 100)) for i in range(1, 100)]
    used8 = {(u, v) for u, v, _ in base8}
    e8 = list(base8)
    while len(e8) < 3000:
        u = rng.randint(2, 100)
        v = rng.randint(1, u - 1)
        if (u, v) not in used8:
            used8.add((u, v))
            e8.append((u, v, rng.randint(0, 100)))
    rng.shuffle(e8)
    c8 = (100, 1, e8)
    # 09: n=100, m=5000, node 77 unreachable
    base9 = [(i, i + 1, rng.randint(1, 50)) for i in range(1, 100) if i != 76 and i != 77]
    base9.append((76, 78, 10))
    c9 = (100, 1, gen_unique_edges(rng, 100, 5000, base9, forbid_dst=77))
    # 10: n=100, m=6000 full dense
    base10 = [(rng.randint(1, i - 1), i, rng.randint(1, 100)) for i in range(2, 101)]
    c10 = (100, 37, gen_unique_edges(rng, 100, 6000, base10))

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, k, edges) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, k, edges))


if __name__ == "__main__":
    main()
