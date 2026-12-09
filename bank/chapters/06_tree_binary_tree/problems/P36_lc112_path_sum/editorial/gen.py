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



def fmt(vals, lc, rc, target):
    n = len(lc) - 1
    if n == 0:
        return f"0 {target}\n"
    lines = [f"{n} {target}"]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def all_leaf_sums(vals, lc, rc):
    res = []
    st = [(1, vals[1])]
    while st:
        u, s = st.pop()
        if lc[u] == 0 and rc[u] == 0:
            res.append(s)
        else:
            if rc[u]:
                st.append((rc[u], s + vals[rc[u]]))
            if lc[u]:
                st.append((lc[u], s + vals[lc[u]]))
    return res


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260636)

    cases = []
    cases.append(("01", "9 22\n5 2 3\n4 4 0\n8 5 6\n11 7 8\n13 0 0\n4 0 9\n7 0 0\n2 0 0\n1 0 0\n"))
    cases.append(("02", "0 0\n"))
    # 03: root=1, lc=2(val=2); target=1 -> internal node only, NO!
    cases.append(("03", "2 1\n1 2 0\n2 0 0\n"))
    # 04: single node hit
    cases.append(("04", "1 -7\n-7 0 0\n"))
    # 05: negative cancellation path
    cases.append(("05", "5 -5\n10 2 3\n20 4 0\n-15 0 5\n-35 0 0\n10 0 0\n"))
    # 06: near miss
    v6, l6, r6 = build_complete(31, rng, lambda i, r: r.randint(1, 20))
    sums6 = set(all_leaf_sums(v6, l6, r6))
    t6 = max(sums6) + 1
    cases.append(("06", fmt(v6, l6, r6, t6)))
    # 07: deep chain n=2000 hit
    v7, l7, r7 = build_chain(2000, rng, "zig", lambda i, r: r.randint(-50000, 50000))
    t7 = all_leaf_sums(v7, l7, r7)[0]
    cases.append(("07", fmt(v7, l7, r7, t7)))
    # 08: complete n=4095 no solution
    v8, l8, r8 = build_complete(4095, rng, lambda i, r: r.randint(-1000, 1000))
    sums8 = set(all_leaf_sums(v8, l8, r8))
    t8 = 0
    while t8 in sums8:
        t8 += 1
    cases.append(("08", fmt(v8, l8, r8, t8)))
    # 09: large random n=8000 YES
    v9, l9, r9 = build_random_tree(8000, rng, lambda i, r: r.randint(-10000, 10000))
    sums9 = all_leaf_sums(v9, l9, r9)
    cases.append(("09", fmt(v9, l9, r9, sums9[len(sums9) // 2])))
    # 10: large random n=8000 NO
    v10, l10, r10 = build_random_tree(8000, rng, lambda i, r: r.randint(-10000, 10000))
    sums10 = set(all_leaf_sums(v10, l10, r10))
    t10 = max(sums10) + 7
    cases.append(("10", fmt(v10, l10, r10, t10)))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
