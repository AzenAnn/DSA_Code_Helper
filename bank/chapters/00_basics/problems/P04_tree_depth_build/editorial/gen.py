import os
import random
import sys


def write_tree(out_dir: str, cid: str, n: int, lc: list[int], rc: list[int]) -> None:
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def permute_tree(rng: random.Random, n: int, lc: list[int], rc: list[int]) -> tuple[list[int], list[int]]:
    # Keep root = 1, permute 2..n
    perm = [0, 1] + list(range(2, n + 1))
    tail = perm[2:]
    rng.shuffle(tail)
    perm[2:] = tail
    nlc = [0] * (n + 1)
    nrc = [0] * (n + 1)
    for i in range(1, n + 1):
        u = perm[i]
        nlc[u] = perm[lc[i]] if lc[i] else 0
        nrc[u] = perm[rc[i]] if rc[i] else 0
    return nlc, nrc


def build_random_tree(rng: random.Random, n: int, bias_deep: float = 0.0) -> tuple[list[int], list[int]]:
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    # Track available slots (node, side: 0=left, 1=right)
    slots = [(1, 0), (1, 1)]
    for u in range(2, n + 1):
        if bias_deep > 0.0 and rng.random() < bias_deep:
            # Prefer recent slots to create deeper branches
            lo = max(0, len(slots) - 8)
            idx = rng.randint(lo, len(slots) - 1)
        else:
            idx = rng.randrange(len(slots))
        parent, side = slots[idx]
        slots[idx] = slots[-1]
        slots.pop()
        if side == 0:
            lc[parent] = u
        else:
            rc[parent] = u
        slots.append((u, 0))
        slots.append((u, 1))
    return lc, rc


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260004)

    # 01: classic Luogu P4913 sample (n=7)
    lc01 = [0, 2, 3, 4, 0, 0, 0, 0]
    rc01 = [0, 7, 6, 5, 0, 0, 0, 0]
    write_tree(out_dir, "01", 7, lc01, rc01)

    # 02: single node n=1
    write_tree(out_dir, "02", 1, [0, 0], [0, 0])

    # 03: small zigzag chain n=12
    n03 = 12
    lc03 = [0] * (n03 + 1)
    rc03 = [0] * (n03 + 1)
    for i in range(1, n03):
        if i % 2 == 1:
            lc03[i] = i + 1
        else:
            rc03[i] = i + 1
    write_tree(out_dir, "03", n03, lc03, rc03)

    # 04: perfect binary tree depth 10 (n=1023)
    n04 = 1023
    lc04 = [0] * (n04 + 1)
    rc04 = [0] * (n04 + 1)
    for i in range(1, n04 // 2 + 1):
        lc04[i] = 2 * i
        rc04[i] = 2 * i + 1
    write_tree(out_dir, "04", n04, lc04, rc04)

    # 05: shuffled node IDs (n=200)
    n05 = 200
    lc05, rc05 = build_random_tree(rng, n05, bias_deep=0.5)
    lc05, rc05 = permute_tree(rng, n05, lc05, rc05)
    write_tree(out_dir, "05", n05, lc05, rc05)

    # 06: caterpillar tree (spine of 1500 nodes, each spine node has a leaf)
    n06 = 3000
    lc06 = [0] * (n06 + 1)
    rc06 = [0] * (n06 + 1)
    # Spine: 1, 3, 5, ..., 2999; leaves: 2, 4, 6, ..., 3000
    for k in range(1500):
        u = 2 * k + 1
        leaf = 2 * k + 2
        if k % 2 == 0:
            lc06[u] = leaf
            if u + 2 <= n06:
                rc06[u] = u + 2
        else:
            rc06[u] = leaf
            if u + 2 <= n06:
                lc06[u] = u + 2
    write_tree(out_dir, "06", n06, lc06, rc06)

    # 07: medium unbalanced random tree (n=5000)
    n07 = 5000
    lc07, rc07 = build_random_tree(rng, n07, bias_deep=0.75)
    lc07, rc07 = permute_tree(rng, n07, lc07, rc07)
    write_tree(out_dir, "07", n07, lc07, rc07)

    # 08: long left-skewed chain (n=25000)
    n08 = 25000
    lc08 = [0] * (n08 + 1)
    rc08 = [0] * (n08 + 1)
    for i in range(1, n08):
        lc08[i] = i + 1
    write_tree(out_dir, "08", n08, lc08, rc08)

    # 09: long right-skewed chain with shuffled IDs (n=25000)
    n09 = 25000
    lc09 = [0] * (n09 + 1)
    rc09 = [0] * (n09 + 1)
    for i in range(1, n09):
        rc09[i] = i + 1
    lc09, rc09 = permute_tree(rng, n09, lc09, rc09)
    write_tree(out_dir, "09", n09, lc09, rc09)

    # 10: large random binary tree with shuffled IDs (n=22000)
    n10 = 22000
    lc10, rc10 = build_random_tree(rng, n10, bias_deep=0.6)
    lc10, rc10 = permute_tree(rng, n10, lc10, rc10)
    write_tree(out_dir, "10", n10, lc10, rc10)


if __name__ == "__main__":
    main()
