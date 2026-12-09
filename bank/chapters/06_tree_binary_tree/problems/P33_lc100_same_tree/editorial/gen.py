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



def fmt_one(vals, lc, rc):
    n = len(lc) - 1
    if n == 0:
        return "0\n"
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def fmt_pair(t1, t2):
    return fmt_one(*t1) + fmt_one(*t2)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260633)

    cases = []
    cases.append(("01", "3\n1 2 3\n2 0 0\n3 0 0\n3\n1 3 2\n3 0 0\n2 0 0\n"))
    cases.append(("02", "2\n1 2 0\n2 0 0\n2\n1 0 2\n2 0 0\n"))
    cases.append(("03", "0\n0\n"))
    cases.append(("04", "0\n1\n1 0 0\n"))

    # 05: same shape, one deep leaf value differs
    v5, l5, r5 = build_complete(31, rng, lambda i, r: r.randint(-20, 20), shuffle_ids=False)
    v5b, l5b, r5b = list(v5), list(l5), list(r5)
    v5b[31] += 1
    v5b, l5b, r5b = permute_nonroot(v5b, l5b, r5b, rng)
    cases.append(("05", fmt_pair((v5, l5, r5), (v5b, l5b, r5b))))

    # 06: mirrored tree -> NO
    v6, l6, r6 = build_random_tree(40, rng, lambda i, r: r.randint(1, 5), shuffle_ids=False)
    v6b, l6b, r6b = list(v6), list(r6), list(l6)
    v6b, l6b, r6b = permute_nonroot(v6b, l6b, r6b, rng)
    cases.append(("06", fmt_pair((v6, l6, r6), (v6b, l6b, r6b))))

    # 07: different sizes
    t7a = build_complete(15, rng, lambda i, r: i, shuffle_ids=False)
    t7b = build_complete(14, rng, lambda i, r: i, shuffle_ids=False)
    cases.append(("07", fmt_pair(t7a, t7b)))

    # 08: chain n=3000 identical after relabeling
    v8, l8, r8 = build_chain(3000, rng, "zig", lambda i, r: r.randint(-5000, 5000), shuffle_ids=True)
    v8b, l8b, r8b = permute_nonroot(list(v8), list(l8), list(r8), rng)
    cases.append(("08", fmt_pair((v8, l8, r8), (v8b, l8b, r8b))))

    # 09: n=5000 differ at one node's left/right swap
    v9, l9, r9 = build_random_tree(5000, rng, lambda i, r: r.randint(-5000, 5000), shuffle_ids=False)
    v9b, l9b, r9b = list(v9), list(l9), list(r9)
    # find a node with exactly one child
    for i in range(5000, 0, -1):
        if (l9b[i] == 0) != (r9b[i] == 0):
            l9b[i], r9b[i] = r9b[i], l9b[i]
            break
    v9b, l9b, r9b = permute_nonroot(v9b, l9b, r9b, rng)
    cases.append(("09", fmt_pair((v9, l9, r9), (v9b, l9b, r9b))))

    # 10: n=5000 identical
    v10, l10, r10 = build_random_tree(5000, rng, lambda i, r: r.randint(-5000, 5000), shuffle_ids=True)
    v10b, l10b, r10b = permute_nonroot(list(v10), list(l10), list(r10), rng)
    cases.append(("10", fmt_pair((v10, l10, r10), (v10b, l10b, r10b))))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
