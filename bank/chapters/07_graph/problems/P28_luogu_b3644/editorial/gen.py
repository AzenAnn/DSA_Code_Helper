import os
import random
import sys


def fmt(n: int, adj: list[list[int]]) -> str:
    lines = [str(n)]
    for u in range(1, n + 1):
        if adj[u]:
            lines.append(" ".join(map(str, adj[u])) + " 0")
        else:
            lines.append("0")
    return "\n".join(lines) + "\n"


def make_dag(rng: random.Random, n: int, prob: float) -> list[list[int]]:
    perm = list(range(1, n + 1))
    rng.shuffle(perm)
    adj = [[] for _ in range(n + 1)]
    for i in range(n):
        for j in range(i + 1, n):
            if rng.random() < prob:
                adj[perm[i]].append(perm[j])
    return adj


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260728)

    # 01: sample
    a1 = [[], [], [4, 5, 1], [1], [5, 3], [3]]
    c1 = (5, a1)
    # 02: N=1
    c2 = (1, [[], []])
    # 03: all isolated N=10
    c3 = (10, [[] for _ in range(11)])
    # 04: reverse chain 20 -> 19 -> ... -> 1
    a4 = [[] for _ in range(21)]
    for i in range(20, 1, -1):
        a4[i].append(i - 1)
    c4 = (20, a4)
    # 05: binary tree N=31
    a5 = [[] for _ in range(32)]
    for i in range(1, 16):
        a5[i].extend([2 * i, 2 * i + 1])
    c5 = (31, a5)
    # 06: diamond multi-ancestor DAG N=12
    a6 = [[] for _ in range(13)]
    for i in range(1, 10, 3):
        a6[i].extend([i + 1, i + 2])
        if i + 3 <= 12:
            a6[i + 1].append(i + 3)
            a6[i + 2].append(i + 3)
    c6 = (12, a6)
    # 07: forest N=50 (5 trees of 10)
    a7 = [[] for _ in range(51)]
    for b in range(5):
        base = b * 10 + 1
        for i in range(1, 10):
            p = base + rng.randint(0, i - 1)
            a7[p].append(base + i)
    c7 = (50, a7)
    # 08: dense layered DAG N=80 (8 layers of 10)
    perm8 = list(range(1, 81))
    rng.shuffle(perm8)
    a8 = [[] for _ in range(81)]
    for l in range(7):
        for u in perm8[l * 10:(l + 1) * 10]:
            for v in perm8[(l + 1) * 10:(l + 2) * 10]:
                if rng.random() < 0.7:
                    a8[u].append(v)
    c8 = (80, a8)
    # 09: random sparse DAG N=100
    c9 = (100, make_dag(rng, 100, 0.08))
    # 10: random dense DAG N=100
    c10 = (100, make_dag(rng, 100, 0.55))

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, adj) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, adj))


if __name__ == "__main__":
    main()
