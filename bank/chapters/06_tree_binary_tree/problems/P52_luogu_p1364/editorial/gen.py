import os
import random
import sys


def format_tree(nodes):
    lines = [str(len(nodes))]
    for w, l, r in nodes:
        lines.append(f"{w} {l} {r}")
    return "\n".join(lines) + "\n"


def gen_random_bt(rng, n, w_lo, w_hi, permute=False):
    left = [0] * (n + 1)
    right = [0] * (n + 1)
    avail = [(1, 0), (1, 1)]
    for u in range(2, n + 1):
        idx = rng.randrange(len(avail))
        p, side = avail.pop(idx)
        if side == 0:
            left[p] = u
        else:
            right[p] = u
        avail.append((u, 0))
        avail.append((u, 1))
    perm = list(range(1, n + 1))
    if permute:
        rng.shuffle(perm)
    mp = {i: perm[i - 1] for i in range(1, n + 1)}
    mp[0] = 0
    nodes = [None] * n
    for i in range(1, n + 1):
        ni = mp[i]
        nodes[ni - 1] = (rng.randint(w_lo, w_hi), mp[left[i]], mp[right[i]])
    return nodes


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260652)

    # 01: Official sample
    c1 = [(13, 2, 3), (4, 0, 0), (12, 4, 5), (20, 0, 0), (40, 0, 0)]

    # 02: Single node
    c2 = [(100000, 0, 0)]

    # 03: Two nodes unbalanced
    c3 = [(1, 2, 0), (100000, 0, 0)]

    # 04: All zero weights
    c4 = [(0, 2, 3), (0, 4, 5), (0, 6, 7), (0, 0, 0), (0, 0, 0), (0, 0, 0), (0, 0, 0)]

    # 05: Left-skewed chain n=30
    c5 = [(rng.randint(1, 1000), i + 1 if i < 30 else 0, 0) for i in range(1, 31)]

    # 06: Right-skewed chain n=50, heavy weight at tail
    c6 = []
    for i in range(1, 51):
        w = 100000 if i == 50 else rng.randint(1, 50)
        c6.append((w, 0, i + 1 if i < 50 else 0))

    # 07: Full binary tree n=31, uniform weights
    c7 = []
    for i in range(1, 32):
        l = 2 * i if 2 * i <= 31 else 0
        r = 2 * i + 1 if 2 * i + 1 <= 31 else 0
        c7.append((100, l, r))

    # 08: Full binary tree n=63, heavy weight on one deep leaf
    c8 = []
    for i in range(1, 64):
        l = 2 * i if 2 * i <= 63 else 0
        r = 2 * i + 1 if 2 * i + 1 <= 63 else 0
        w = 100000 if i == 63 else rng.randint(10, 500)
        c8.append((w, l, r))

    # 09: Permuted random binary tree (root != 1), n=80
    c9 = gen_random_bt(rng, 80, 0, 10000, permute=True)

    # 10: Max size n=100, large weights near 1e5
    c10 = gen_random_bt(rng, 100, 50000, 100000, permute=True)

    for idx, nodes in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_tree(nodes))


if __name__ == "__main__":
    main()
