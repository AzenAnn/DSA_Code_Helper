import os
import random
import sys


def format_func_graph(arr):
    return f"{len(arr)}\n" + " ".join(map(str, arr)) + "\n"


def permute_func(rng, nxt_1based):
    n = len(nxt_1based) - 1
    perm = list(range(1, n + 1))
    rng.shuffle(perm)
    out = [0] * n
    for i in range(1, n + 1):
        out[perm[i - 1] - 1] = perm[nxt_1based[i] - 1]
    return out


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260718)

    # 01: Official sample
    c1 = [2, 4, 2, 3, 1]

    # 02: Minimum 2-cycle
    c2 = [2, 1]

    # 03: Single 500-cycle (permuted)
    nxt3 = [0] + [i + 1 for i in range(1, 500)] + [1]
    c3 = permute_func(rng, nxt3)

    # 04: Multiple disjoint cycles of sizes 13, 29, 7, 100, 51
    sizes4 = [13, 29, 7, 100, 51]
    nxt4 = [0]
    cur = 1
    for sz in sizes4:
        for j in range(sz):
            nxt4.append(cur + (j + 1) % sz)
        cur += sz
    c4 = permute_func(rng, nxt4)

    # 05: Long chain of 4998 leading into a 2-cycle (n=5000)
    nxt5 = [0] * 5001
    nxt5[1] = 2
    nxt5[2] = 1
    for i in range(3, 5001):
        nxt5[i] = i - 1
    c5 = permute_func(rng, nxt5)

    # 06: Huge star feeding into a 4-cycle (n=4000)
    nxt6 = [0] * 4001
    nxt6[1], nxt6[2], nxt6[3], nxt6[4] = 2, 3, 4, 1
    for i in range(5, 4001):
        nxt6[i] = rng.randint(1, 4)
    c6 = permute_func(rng, nxt6)

    # 07: Multi-component unicyclic forest with hidden 3-cycle (n=10000)
    nxt7 = [0] * 10001
    cycles7 = [500, 1200, 3, 800, 2500]
    pos = 1
    cycle_nodes = []
    for sz in cycles7:
        for j in range(sz):
            nxt7[pos + j] = pos + (j + 1) % sz
            cycle_nodes.append(pos + j)
        pos += sz
    for i in range(pos, 10001):
        nxt7[i] = rng.randint(1, i - 1)
    c7 = permute_func(rng, nxt7)

    # 08: Random functional graph (no self-loops), n=15000
    c8 = []
    for i in range(1, 15001):
        v = rng.randint(1, 14999)
        if v >= i:
            v += 1
        c8.append(v)

    # 09: Single giant 30000-cycle (~175KB)
    nxt9 = [0] + [i + 1 for i in range(1, 30000)] + [1]
    c9 = permute_func(rng, nxt9)

    # 10: Large multi-cycle + trees n=30000 (~175KB)
    nxt10 = [0] * 30001
    cycles10 = [4000, 7000, 23, 555, 1999, 17]
    pos = 1
    for sz in cycles10:
        for j in range(sz):
            nxt10[pos + j] = pos + (j + 1) % sz
        pos += sz
    for i in range(pos, 30001):
        nxt10[i] = rng.randint(1, i - 1)
    c10 = permute_func(rng, nxt10)

    for idx, arr in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_func_graph(arr))


if __name__ == "__main__":
    main()
