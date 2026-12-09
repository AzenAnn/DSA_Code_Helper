import os
import random
import sys

def permute_nonroot(vals, lc, rc, rng):
    n = len(lc) - 1
    if n <= 1:
        return vals, lc, rc
    perm = [0, 1] + list(range(2, n + 1))
    sub = perm[2:]
    rng.shuffle(sub)
    perm[2:] = sub
    nvals = [0] * (n + 1) if vals is not None else None
    nlc = [0] * (n + 1)
    nrc = [0] * (n + 1)
    for old in range(1, n + 1):
        nw = perm[old]
        if vals is not None:
            nvals[nw] = vals[old]
        nlc[nw] = perm[lc[old]] if lc[old] else 0
        nrc[nw] = perm[rc[old]] if rc[old] else 0
    return nvals, nlc, nrc


def build_complete(n, rng, val_fn=None, shuffle_ids=True):
    vals = [0] + [val_fn(i, rng) for i in range(1, n + 1)] if val_fn else None
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc


def build_chain(n, rng, mode="zig", val_fn=None, shuffle_ids=True):
    vals = [0] + [val_fn(i, rng) for i in range(1, n + 1)] if val_fn else None
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if mode == "left":
            lc[i] = i + 1
        elif mode == "right":
            rc[i] = i + 1
        elif mode == "alt":
            if i % 2 == 1:
                lc[i] = i + 1
            else:
                rc[i] = i + 1
        else:
            if rng.randrange(2) == 0:
                lc[i] = i + 1
            else:
                rc[i] = i + 1
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc


def build_random_tree(n, rng, val_fn=None, shuffle_ids=True):
    vals = [0] + [val_fn(i, rng) for i in range(1, n + 1)] if val_fn else None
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
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc



def fmt(vals, lc, rc, dels):
    n = len(lc) - 1
    k = len(dels)
    lines = [f"{n} {k}"]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    if k > 0:
        lines.append(" ".join(str(x) for x in dels))
    return "\n".join(lines) + "\n"


def unique_vals(n, rng, hi=100000):
    arr = rng.sample(range(1, hi + 1), n)
    return [0] + arr


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260639)

    cases = []
    # 01: sample
    cases.append(("01", "7 2\n1 2 3\n2 4 5\n3 6 7\n4 0 0\n5 0 0\n6 0 0\n7 0 0\n3 5\n"))
    # 02: delete root
    _, lc2, rc2 = build_complete(7, rng, shuffle_ids=False)
    v2 = [0, 50, 20, 80, 10, 30, 70, 90]
    cases.append(("02", fmt(v2, lc2, rc2, [50])))
    # 03: delete all -> EMPTY
    _, lc3, rc3 = build_random_tree(10, rng, shuffle_ids=False)
    v3 = unique_vals(10, rng, 100)
    d3 = v3[1:]
    rng.shuffle(d3)
    cases.append(("03", fmt(v3, lc3, rc3, d3)))
    # 04: k = 0
    _, lc4, rc4 = build_random_tree(15, rng, shuffle_ids=False)
    v4 = unique_vals(15, rng, 200)
    v4, lc4, rc4 = permute_nonroot(v4, lc4, rc4, rng)
    cases.append(("04", fmt(v4, lc4, rc4, [])))
    # 05: delete contiguous parent-child chain
    _, lc5, rc5 = build_complete(31, rng, shuffle_ids=False)
    v5 = unique_vals(31, rng, 500)
    d5 = [v5[1], v5[2], v5[4], v5[5], v5[3], v5[6]]
    v5, lc5, rc5 = permute_nonroot(v5, lc5, rc5, rng)
    cases.append(("05", fmt(v5, lc5, rc5, d5)))
    # 06: delete only leaves
    _, lc6, rc6 = build_random_tree(40, rng, shuffle_ids=False)
    v6 = unique_vals(40, rng, 500)
    leaves6 = [v6[i] for i in range(1, 41) if lc6[i] == 0 and rc6[i] == 0]
    d6 = leaves6[: max(1, len(leaves6) // 2)]
    v6, lc6, rc6 = permute_nonroot(v6, lc6, rc6, rng)
    cases.append(("06", fmt(v6, lc6, rc6, d6)))
    # 07: delete even levels of perfect tree n=63
    _, lc7, rc7 = build_complete(63, rng, shuffle_ids=False)
    v7 = unique_vals(63, rng, 1000)
    d7 = [v7[i] for i in range(1, 64) if i.bit_length() % 2 == 0]
    v7, lc7, rc7 = permute_nonroot(v7, lc7, rc7, rng)
    cases.append(("07", fmt(v7, lc7, rc7, d7)))
    # 08: chain n=2000 delete alternating nodes
    _, lc8, rc8 = build_chain(2000, rng, "zig", shuffle_ids=False)
    v8 = unique_vals(2000, rng, 50000)
    d8 = [v8[i] for i in range(1, 2001, 2)]
    rng.shuffle(d8)
    v8, lc8, rc8 = permute_nonroot(v8, lc8, rc8, rng)
    cases.append(("08", fmt(v8, lc8, rc8, d8)))
    # 09: large random n=6000 delete half
    _, lc9, rc9 = build_random_tree(6000, rng, shuffle_ids=False)
    v9 = unique_vals(6000, rng, 99999)
    d9 = rng.sample(v9[1:], 3000)
    v9, lc9, rc9 = permute_nonroot(v9, lc9, rc9, rng)
    cases.append(("09", fmt(v9, lc9, rc9, d9)))
    # 10: large random n=7500 delete 2000
    _, lc10, rc10 = build_random_tree(7500, rng, shuffle_ids=False)
    v10 = unique_vals(7500, rng, 99999)
    d10 = rng.sample(v10[1:], 2000)
    v10, lc10, rc10 = permute_nonroot(v10, lc10, rc10, rng)
    cases.append(("10", fmt(v10, lc10, rc10, d10)))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
