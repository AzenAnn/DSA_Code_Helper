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


def fmt(vals, lc, rc, target):
    n = len(lc) - 1
    lines = [f"{n} {target}"]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def make_bst_from_shape(lc, rc, rng, lo=-1000000, hi=1000000, shuffle_ids=True):
    n = len(lc) - 1
    sv = sorted(rng.sample(range(lo, hi + 1), n))
    vals = assign_bst_vals(lc, rc, sv)
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc, sv


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260629)

    cases = []
    cases.append(("01", "5 2\n4 2 3\n2 4 5\n7 0 0\n1 0 0\n3 0 0\n"))
    cases.append(("02", "5 5\n4 2 3\n2 4 5\n7 0 0\n1 0 0\n3 0 0\n"))
    # 03: hit root
    _, lc3, rc3 = build_complete(15, rng, shuffle_ids=False)
    vals3, lc3, rc3, _ = make_bst_from_shape(lc3, rc3, rng, -50, 50)
    cases.append(("03", fmt(vals3, lc3, rc3, vals3[1])))
    # 04: hit leaf
    _, lc4, rc4 = build_random_tree(50, rng, shuffle_ids=False)
    vals4, lc4, rc4, _ = make_bst_from_shape(lc4, rc4, rng, -200, 200)
    leaves4 = [i for i in range(1, 51) if lc4[i] == 0 and rc4[i] == 0]
    cases.append(("04", fmt(vals4, lc4, rc4, vals4[leaves4[-1]])))
    # 05: single node negative
    cases.append(("05", "1 -999\n-999 0 0\n"))
    # 06: smaller than min -> NONE
    _, lc6, rc6 = build_random_tree(100, rng, shuffle_ids=False)
    vals6, lc6, rc6, sv6 = make_bst_from_shape(lc6, rc6, rng, -500, 500)
    cases.append(("06", fmt(vals6, lc6, rc6, sv6[0] - 10)))
    # 07: chain n=2000
    _, lc7, rc7 = build_chain(2000, rng, "zig", shuffle_ids=False)
    vals7, lc7, rc7, _ = make_bst_from_shape(lc7, rc7, rng, -50000, 50000)
    # pick a deep node
    cur = 1
    for _ in range(1500):
        cur = lc7[cur] if lc7[cur] else rc7[cur]
    cases.append(("07", fmt(vals7, lc7, rc7, vals7[cur])))
    # 08: balanced complete n=4095
    _, lc8, rc8 = build_complete(4095, rng, shuffle_ids=False)
    vals8, lc8, rc8, _ = make_bst_from_shape(lc8, rc8, rng, -50000, 50000)
    cur = lc8[rc8[1]]
    cases.append(("08", fmt(vals8, lc8, rc8, vals8[cur])))
    # 09: large random miss n=8000
    _, lc9, rc9 = build_random_tree(8000, rng, shuffle_ids=False)
    vals9, lc9, rc9, sv9 = make_bst_from_shape(lc9, rc9, rng, -100000, 100000)
    sv9_set = set(sv9)
    miss = 0
    for cand in range(sv9[4000], sv9[4000] + 10000):
        if cand not in sv9_set:
            miss = cand
            break
    cases.append(("09", fmt(vals9, lc9, rc9, miss)))
    # 10: large random hit n=8000
    _, lc10, rc10 = build_random_tree(8000, rng, shuffle_ids=False)
    vals10, lc10, rc10, _ = make_bst_from_shape(lc10, rc10, rng, -100000, 100000)
    target_node = lc10[1] if lc10[1] else rc10[1]
    cases.append(("10", fmt(vals10, lc10, rc10, vals10[target_node])))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
