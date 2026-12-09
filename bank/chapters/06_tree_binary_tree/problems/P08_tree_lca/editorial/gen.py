import os
import random
import sys


def format_case(n, root, lc, rc, queries) -> str:
    lines = [f"{n} {len(queries)}", str(root)]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    for u, v in queries:
        lines.append(f"{u} {v}")
    return "\n".join(lines) + "\n"


def permute_tree(n, lc, rc, rng: random.Random, keep_root_1: bool = False):
    perm = [0] + list(range(1, n + 1))
    if not keep_root_1:
        sub = perm[1:]
        rng.shuffle(sub)
        perm[1:] = sub
    else:
        sub = perm[2:]
        rng.shuffle(sub)
        perm[2:] = sub
    nlc = [0] * (n + 1)
    nrc = [0] * (n + 1)
    for old in range(1, n + 1):
        nw = perm[old]
        nlc[nw] = perm[lc[old]] if lc[old] else 0
        nrc[nw] = perm[rc[old]] if rc[old] else 0
    return perm[1], nlc, nrc


def gen_random_tree(n: int, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    slots = [(1, 0), (1, 1)]
    for i in range(2, n + 1):
        pick = rng.randrange(len(slots))
        p, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        if side == 0:
            lc[p] = i
        else:
            rc[p] = i
        slots.append((i, 0))
        slots.append((i, 1))
    return permute_tree(n, lc, rc, rng)


def gen_complete_tree(n: int, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    return 1, lc, rc


def gen_chain_tree(n: int, rng: random.Random, shuffle_all: bool = True):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if i % 2 == 1:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    if shuffle_all:
        return permute_tree(n, lc, rc, rng)
    return 1, lc, rc


def gen_y_tree(n: int, rng: random.Random):
    # stem of length n//3, then two long branches
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    stem = n // 3
    for i in range(1, stem):
        lc[i] = i + 1
    b1_start = stem + 1
    b1_end = stem + (n - stem) // 2
    b2_start = b1_end + 1
    lc[stem] = b1_start
    rc[stem] = b2_start
    for i in range(b1_start, b1_end):
        lc[i] = i + 1
    for i in range(b2_start, n):
        rc[i] = i + 1
    return permute_tree(n, lc, rc, rng)


def gen_queries(n: int, q: int, rng: random.Random, leaves=None):
    queries = []
    for idx in range(q):
        if leaves and idx % 2 == 0:
            u = leaves[rng.randrange(len(leaves))]
            v = leaves[rng.randrange(len(leaves))]
        else:
            u = rng.randint(1, n)
            v = rng.randint(1, n)
        queries.append((u, v))
    return queries


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260608)

    cases = []
    cases.append((
        "01",
        "7 4\n1\n2 3\n4 5\n6 7\n0 0\n0 0\n0 0\n0 0\n4 5\n4 6\n2 5\n3 3\n",
    ))
    cases.append((
        "02",
        "5 3\n3\n0 0\n0 0\n1 4\n2 5\n0 0\n2 5\n1 5\n4 2\n",
    ))
    cases.append((
        "03",
        "1 3\n1\n0 0\n1 1\n1 1\n1 1\n",
    ))

    # 04: mixed small random
    r, lc, rc = gen_random_tree(20, rng)
    cases.append(("04", format_case(20, r, lc, rc, gen_queries(20, 50, rng))))

    # 05: small chain
    r, lc, rc = gen_chain_tree(500, rng, shuffle_all=True)
    cases.append(("05", format_case(500, r, lc, rc, gen_queries(500, 500, rng))))

    # 06: perfect binary tree
    r, lc, rc = gen_complete_tree(4095, rng)
    leaves = [i for i in range(1, 4096) if lc[i] == 0 and rc[i] == 0]
    cases.append(("06", format_case(4095, r, lc, rc, gen_queries(4095, 5000, rng, leaves))))

    # 07: Y-shaped tree (two deep branches)
    r, lc, rc = gen_y_tree(6000, rng)
    cases.append(("07", format_case(6000, r, lc, rc, gen_queries(6000, 6000, rng))))

    # 08: extreme long chain n=10000, q=10000 (kills O(nq) climbing & recursion)
    r, lc, rc = gen_chain_tree(10000, rng, shuffle_all=False)
    q08 = [(rng.randint(8000, 10000), rng.randint(1, 2000)) if i % 2 == 0 else (rng.randint(9000, 10000), rng.randint(9000, 10000)) for i in range(10000)]
    cases.append(("08", format_case(10000, r, lc, rc, q08)))

    # 09: large shuffled random tree n=10000, q=10000
    r, lc, rc = gen_random_tree(10000, rng)
    cases.append(("09", format_case(10000, r, lc, rc, gen_queries(10000, 10000, rng))))

    # 10: large random tree with high leaf-pair queries n=10000, q=10000
    r, lc, rc = gen_random_tree(10000, rng)
    leaves10 = [i for i in range(1, 10001) if lc[i] == 0 and rc[i] == 0]
    cases.append(("10", format_case(10000, r, lc, rc, gen_queries(10000, 10000, rng, leaves10))))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
