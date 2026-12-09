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



def assign_bst_vals(lc, rc, sorted_vals):
    n = len(lc) - 1
    vals = [0] * (n + 1)
    st = []
    cur = 1
    idx = 0
    while cur != 0 or st:
        while cur != 0:
            st.append(cur)
            cur = lc[cur]
        cur = st.pop()
        vals[cur] = sorted_vals[idx]
        idx += 1
        cur = rc[cur]
    return vals


def make_bst(lc, rc, rng, lo=-100000, hi=100000, shuffle_ids=True):
    n = len(lc) - 1
    sv = sorted(rng.sample(range(lo, hi + 1), n))
    vals = assign_bst_vals(lc, rc, sv)
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc, sv


def fmt(vals, lc, rc, queries):
    n = len(lc) - 1
    m = len(queries)
    lines = [f"{n} {m}"]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    for p, q in queries:
        lines.append(f"{p} {q}")
    return "\n".join(lines) + "\n"


def rand_queries(sv, m, rng):
    n = len(sv)
    qs = []
    for _ in range(m):
        a = rng.randrange(n)
        b = rng.randrange(n - 1)
        if b >= a:
            b += 1
        qs.append((sv[a], sv[b]))
    return qs


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260638)

    cases = []
    cases.append(("01", "9 2\n6 2 3\n2 4 5\n8 6 7\n0 0 0\n4 8 9\n7 0 0\n9 0 0\n3 0 0\n5 0 0\n2 8\n2 4\n"))
    cases.append(("02", "2 2\n10 2 0\n5 0 0\n5 10\n10 5\n"))
    # 03: negative values
    _, lc3, rc3 = build_complete(31, rng, shuffle_ids=False)
    v3, lc3, rc3, sv3 = make_bst(lc3, rc3, rng, -500, -1)
    cases.append(("03", fmt(v3, lc3, rc3, rand_queries(sv3, 20, rng))))
    # 04: ancestor-descendant queries
    _, lc4, rc4 = build_complete(63, rng, shuffle_ids=False)
    v4, lc4, rc4, _ = make_bst(lc4, rc4, rng, -1000, 1000, shuffle_ids=False)
    qs4 = []
    for leaf in range(32, 64):
        anc = leaf
        steps = rng.randint(1, 5)
        for _ in range(steps):
            anc //= 2
        if rng.randrange(2) == 0:
            qs4.append((v4[anc], v4[leaf]))
        else:
            qs4.append((v4[leaf], v4[anc]))
    v4, lc4, rc4 = permute_nonroot(v4, lc4, rc4, rng)
    cases.append(("04", fmt(v4, lc4, rc4, qs4)))
    # 05: chain n=1000, m=200
    _, lc5, rc5 = build_chain(1000, rng, "zig", shuffle_ids=False)
    v5, lc5, rc5, sv5 = make_bst(lc5, rc5, rng, -50000, 50000)
    cases.append(("05", fmt(v5, lc5, rc5, rand_queries(sv5, 200, rng))))
    # 06: complete n=1023, m=500
    _, lc6, rc6 = build_complete(1023, rng, shuffle_ids=False)
    v6, lc6, rc6, sv6 = make_bst(lc6, rc6, rng, -50000, 50000)
    cases.append(("06", fmt(v6, lc6, rc6, rand_queries(sv6, 500, rng))))
    # 07: extreme range -10^9..10^9
    _, lc7, rc7 = build_random_tree(300, rng, shuffle_ids=False)
    v7, lc7, rc7, sv7 = make_bst(lc7, rc7, rng, -1000000000, 1000000000)
    cases.append(("07", fmt(v7, lc7, rc7, rand_queries(sv7, 100, rng))))
    # 08: medium random n=4000, m=1000
    _, lc8, rc8 = build_random_tree(4000, rng, shuffle_ids=False)
    v8, lc8, rc8, sv8 = make_bst(lc8, rc8, rng, -100000, 100000)
    cases.append(("08", fmt(v8, lc8, rc8, rand_queries(sv8, 1000, rng))))
    # 09: large complete n=8191, m=1000
    _, lc9, rc9 = build_complete(8191, rng, shuffle_ids=False)
    v9, lc9, rc9, sv9 = make_bst(lc9, rc9, rng, -100000, 100000)
    cases.append(("09", fmt(v9, lc9, rc9, rand_queries(sv9, 1000, rng))))
    # 10: large random n=7500, m=1000
    _, lc10, rc10 = build_random_tree(7500, rng, shuffle_ids=False)
    v10, lc10, rc10, sv10 = make_bst(lc10, rc10, rng, -100000, 100000)
    cases.append(("10", fmt(v10, lc10, rc10, rand_queries(sv10, 1000, rng))))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
