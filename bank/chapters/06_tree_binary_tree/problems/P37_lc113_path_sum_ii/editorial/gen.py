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


def leaf_path_sums(vals, lc, rc):
    res = []
    st = [(1, vals[1])]
    while st:
        u, s = st.pop()
        if lc[u] == 0 and rc[u] == 0:
            res.append((u, s))
        else:
            if rc[u]:
                st.append((rc[u], s + vals[rc[u]]))
            if lc[u]:
                st.append((lc[u], s + vals[lc[u]]))
    return res


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260637)

    cases = []
    cases.append(("01", "10 22\n5 2 3\n4 4 0\n8 5 6\n11 7 8\n13 0 0\n4 9 10\n7 0 0\n2 0 0\n5 0 0\n1 0 0\n"))
    cases.append(("02", "0 0\n"))
    cases.append(("03", "3 5\n5 2 3\n1 0 0\n-1 0 0\n"))
    cases.append(("04", "1 99\n99 0 0\n"))
    # 05: negative & zero multiple paths summing to 0
    cases.append((
        "05",
        "9 0\n5 2 3\n-5 4 5\n-2 6 7\n0 0 0\n2 8 0\n-3 0 0\n0 0 9\n-2 0 0\n-3 0 0\n",
    ))
    # 06: perfect tree n=63 all zeros -> 32 paths
    v6, l6, r6 = build_complete(63, rng, lambda i, r: 0)
    cases.append(("06", fmt(v6, l6, r6, 0)))
    # 07: chain n=1000
    v7, l7, r7 = build_chain(1000, rng, "zig", lambda i, r: r.randint(-50, 50))
    t7 = leaf_path_sums(v7, l7, r7)[0][1]
    cases.append(("07", fmt(v7, l7, r7, t7)))
    # 08: comb tree n=200 with ~25 hitting leaves
    k8 = 100
    n8 = 200
    v8 = [0] + [rng.randint(-20, 20) for _ in range(n8)]
    l8 = [0] * (n8 + 1)
    r8 = [0] * (n8 + 1)
    for i in range(1, k8):
        l8[i] = i + 1
        r8[i] = k8 + i
    r8[k8] = 2 * k8
    target8 = 100
    pref = 0
    for i in range(1, k8 + 1):
        pref += v8[i]
        leaf = k8 + i
        if i % 4 == 0:
            v8[leaf] = target8 - pref
    v8, l8, r8 = permute_nonroot(v8, l8, r8, rng)
    cases.append(("08", fmt(v8, l8, r8, target8)))
    # 09: large random n=5000 NONE
    v9, l9, r9 = build_random_tree(5000, rng, lambda i, r: r.randint(-500, 500))
    lps9 = leaf_path_sums(v9, l9, r9)
    t9 = max(s for _, s in lps9) + 123
    cases.append(("09", fmt(v9, l9, r9, t9)))
    # 10: large random n=5000 with ~15 hitting paths
    v10, l10, r10 = build_random_tree(5000, rng, lambda i, r: r.randint(-500, 500), shuffle_ids=False)
    lps10 = leaf_path_sums(v10, l10, r10)
    target10 = 777
    rng.shuffle(lps10)
    for u, s in lps10[:15]:
        v10[u] += target10 - s
    v10, l10, r10 = permute_nonroot(v10, l10, r10, rng)
    cases.append(("10", fmt(v10, l10, r10, target10)))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
