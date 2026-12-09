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



def fmt(vals, lc, rc):
    n = len(lc) - 1
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def build_comb(k, rng):
    # Main chain of length k, each node has a leaf hanging on the other side
    n = 2 * k
    vals = [0] + [rng.randint(-100, 100) for _ in range(n)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, k):
        lc[i] = i + 1
        rc[i] = k + i
    rc[k] = 2 * k
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc


def build_broom(handle, sub, rng):
    n = handle + sub
    vals = [0] + [rng.randint(-500, 500) for _ in range(n)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, handle):
        if i % 2 == 1:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    lc[handle] = handle + 1
    for j in range(1, sub + 1):
        u = handle + j
        if 2 * j <= sub:
            lc[u] = handle + 2 * j
        if 2 * j + 1 <= sub:
            rc[u] = handle + 2 * j + 1
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return vals, lc, rc


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260635)

    cases = [
        ("01", "4\n1 2 3\n2 0 4\n3 0 0\n5 0 0\n"),
        ("02", "1\n-42 0 0\n"),
        ("03", "7\n0 2 3\n-5 4 5\n10 6 7\n-100 0 0\n0 0 0\n-1 0 0\n999 0 0\n"),
        ("04", fmt(*build_chain(100, rng, "left", lambda i, r: r.randint(-99, 99)))),
        ("05", "6\n10 0 2\n20 0 3\n30 4 5\n40 0 6\n50 0 0\n60 0 0\n"),
        ("06", fmt(*build_comb(40, rng))),
        ("07", fmt(*build_complete(127, rng, lambda i, r: r.randint(-50, 50)))),
        ("08", fmt(*build_broom(120, 63, rng))),
        ("09", fmt(*build_random_tree(500, rng, lambda i, r: r.randint(-999, 999)))),
        ("10", fmt(*build_complete(1000, rng, lambda i, r: r.randint(-999, 999)))),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
