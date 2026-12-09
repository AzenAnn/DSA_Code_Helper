import os
import random
import sys


def permute_p5018(vals, lc, rc, rng):
    n = len(vals) - 1
    if n <= 1:
        return vals, lc, rc
    perm = [0, 1] + list(range(2, n + 1))
    sub = perm[2:]
    rng.shuffle(sub)
    perm[2:] = sub
    nvals = [0] * (n + 1)
    nlc = [-1] * (n + 1)
    nrc = [-1] * (n + 1)
    for old in range(1, n + 1):
        nw = perm[old]
        nvals[nw] = vals[old]
        nlc[nw] = perm[lc[old]] if lc[old] != -1 else -1
        nrc[nw] = perm[rc[old]] if rc[old] != -1 else -1
    return nvals, nlc, nrc


def fmt(vals, lc, rc):
    n = len(vals) - 1
    lines = [str(n), " ".join(str(vals[i]) for i in range(1, n + 1))]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def make_sym_tree(half_size, rng, val_lo=1, val_hi=20):
    """Build a symmetric tree of size 2 * half_size + 1."""
    # Build random left subtree of size half_size on ids 2..half_size+1
    n = 2 * half_size + 1
    vals = [0] * (n + 1)
    lc = [-1] * (n + 1)
    rc = [-1] * (n + 1)
    vals[1] = rng.randint(val_lo, val_hi)
    if half_size == 0:
        return vals, lc, rc
    lc[1] = 2
    rc[1] = 2 + half_size
    vals[2] = rng.randint(val_lo, val_hi)
    vals[2 + half_size] = vals[2]
    slots = [(2, 0), (2, 1)]
    for k in range(1, half_size):
        u = 2 + k
        mu = 2 + half_size + k
        pick = rng.randrange(len(slots))
        p, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        mp = p + half_size
        if side == 0:
            lc[p] = u
            rc[mp] = mu
        else:
            rc[p] = u
            lc[mp] = mu
        v = rng.randint(val_lo, val_hi)
        vals[u] = v
        vals[mu] = v
        slots.append((u, 0))
        slots.append((u, 1))
    return vals, lc, rc


def attach_subtree(base_vals, base_lc, base_rc, parent, side, sub_vals, sub_lc, sub_rc):
    offset = len(base_vals) - 1
    m = len(sub_vals) - 1
    for i in range(1, m + 1):
        base_vals.append(sub_vals[i])
        base_lc.append(sub_lc[i] + offset if sub_lc[i] != -1 else -1)
        base_rc.append(sub_rc[i] + offset if sub_rc[i] != -1 else -1)
    if side == 0:
        base_lc[parent] = offset + 1
    else:
        base_rc[parent] = offset + 1


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260634)

    cases = []
    # 01: classic sample
    cases.append((
        "01",
        "10\n2 2 5 5 5 5 4 4 2 3\n9 10\n-1 -1\n-1 -1\n-1 -1\n-1 -1\n-1 2\n3 4\n5 6\n-1 -1\n7 8\n",
    ))
    # 02: single node
    cases.append(("02", "1\n42\n-1 -1\n"))
    # 03: symmetric full tree n=7
    cases.append(("03", "7\n1 2 2 3 4 4 3\n2 3\n4 5\n6 7\n-1 -1\n-1 -1\n-1 -1\n-1 -1\n"))
    # 04: symmetric shape, distinct weights -> 1
    v4 = [0] + list(range(1, 16))
    l4 = [-1] + [2 * i if 2 * i <= 15 else -1 for i in range(1, 16)]
    r4 = [-1] + [2 * i + 1 if 2 * i + 1 <= 15 else -1 for i in range(1, 16)]
    cases.append(("04", fmt(*permute_p5018(v4, l4, r4, rng))))
    # 05: asymmetric root with symmetric subtree of size 15
    bv5 = [0, 10, 20]
    bl5 = [-1, 2, -1]
    br5 = [-1, -1, -1]
    sv5a, sl5a, sr5a = make_sym_tree(7, rng, 1, 5)
    sv5b, sl5b, sr5b = make_sym_tree(6, rng, 1, 5)
    attach_subtree(bv5, bl5, br5, 1, 1, sv5a, sl5a, sr5a)
    attach_subtree(bv5, bl5, br5, 2, 0, sv5b, sl5b, sr5b)
    cases.append(("05", fmt(*permute_p5018(bv5, bl5, br5, rng))))
    # 06: multiple symmetric subtrees of sizes 11, 25, 41
    bv6 = [0, 1, 2, 3, 4]
    bl6 = [-1, 2, 4, -1, -1]
    br6 = [-1, 3, -1, -1, -1]
    for parent, side, h in [(4, 0, 5), (4, 1, 12), (3, 0, 20), (3, 1, 18)]:
        sv, sl, sr = make_sym_tree(h, rng, 1, 10)
        attach_subtree(bv6, bl6, br6, parent, side, sv, sl, sr)
    cases.append(("06", fmt(*permute_p5018(bv6, bl6, br6, rng))))
    # 07: mirror double chain n=2001
    n7 = 2001
    v7 = [0] * (n7 + 1)
    l7 = [-1] * (n7 + 1)
    r7 = [-1] * (n7 + 1)
    v7[1] = 7
    l7[1] = 2
    r7[1] = 1002
    for k in range(1000):
        u = 2 + k
        mu = 1002 + k
        val = rng.randint(1, 50)
        v7[u] = val
        v7[mu] = val
        if k + 1 < 1000:
            if k % 2 == 0:
                l7[u] = u + 1
                r7[mu] = mu + 1
            else:
                r7[u] = u + 1
                l7[mu] = mu + 1
    cases.append(("07", fmt(*permute_p5018(v7, l7, r7, rng))))
    # 08: all equal weights full binary tree n=8191
    n8 = 8191
    v8 = [0] + [5] * n8
    l8 = [-1] + [2 * i if 2 * i <= n8 else -1 for i in range(1, n8 + 1)]
    r8 = [-1] + [2 * i + 1 if 2 * i + 1 <= n8 else -1 for i in range(1, n8 + 1)]
    cases.append(("08", fmt(*permute_p5018(v8, l8, r8, rng))))
    # 09: full binary tree n=8191, one leaf weight altered -> ans = 4095
    v9 = [0] + [9] * n8
    v9[n8] = 8
    l9 = [-1] + [2 * i if 2 * i <= n8 else -1 for i in range(1, n8 + 1)]
    r9 = [-1] + [2 * i + 1 if 2 * i + 1 <= n8 else -1 for i in range(1, n8 + 1)]
    cases.append(("09", fmt(*permute_p5018(v9, l9, r9, rng))))
    # 10: large mixed n=12000 with embedded large symmetric subtrees
    # Build random backbone of 100 nodes, attach symmetric subtrees
    bv10 = [0] + [rng.randint(1, 3) for _ in range(100)]
    bl10 = [-1] * 101
    br10 = [-1] * 101
    slots = [(1, 0), (1, 1)]
    for i in range(2, 101):
        pick = rng.randrange(len(slots))
        p, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        if side == 0:
            bl10[p] = i
        else:
            br10[p] = i
        slots.append((i, 0))
        slots.append((i, 1))
    # Attach symmetric subtrees of various sizes summing to 11900 nodes
    sizes = [2500, 1800, 1200, 449]  # half sizes -> 5001 + 3601 + 2401 + 899 = 11902 -> adjust
    # Wait: exact total = 100 + (2*2500+1) + (2*1800+1) + (2*1200+1) + (2*448+1) = 100 + 5001 + 3601 + 2401 + 897 = 12000!
    for idx_s, h in enumerate([2500, 1800, 1200, 448]):
        p, side = slots[idx_s]
        sv, sl, sr = make_sym_tree(h, rng, 1, 10)
        attach_subtree(bv10, bl10, br10, p, side, sv, sl, sr)
    cases.append(("10", fmt(*permute_p5018(bv10, bl10, br10, rng))))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
