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



def fmt(lc, rc):
    n = len(lc) - 1
    if n == 0:
        return "0\n"
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def build_unbalanced(n, rng):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    # left subtree: small complete of size 15
    lc[1] = 2
    for i in range(2, 16):
        c1 = 2 * (i - 1) + 1
        if i * 2 - 2 <= 15 and 2 * i - 2 > i:
            pass
    # Build small left subtree on nodes 2..16
    for idx in range(1, 16):
        u = idx + 1
        if 2 * idx <= 15:
            lc[u] = 2 * idx + 1
        if 2 * idx + 1 <= 15:
            rc[u] = 2 * idx + 2
    # right subtree: long chain + random branches
    rc[1] = 17
    for i in range(17, n):
        if rng.randrange(2) == 0:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    _, lc, rc = permute_nonroot(None, lc, rc, rng)
    return lc, rc


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260630)

    cases = [
        ("01", "5\n2 3\n0 0\n4 5\n0 0\n0 0\n"),
        ("02", "0\n"),
        ("03", "1\n0 0\n"),
        ("04", fmt(*build_complete(31, rng, shuffle_ids=True)[1:])),
        ("05", fmt(*build_chain(500, rng, "left")[1:])),
        ("06", fmt(*build_chain(1000, rng, "alt")[1:])),
        ("07", fmt(*build_unbalanced(3000, rng))),
        ("08", fmt(*build_complete(8191, rng, shuffle_ids=True)[1:])),
        ("09", fmt(*build_random_tree(12000, rng)[1:])),
        ("10", fmt(*build_chain(15000, rng, "zig")[1:])),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
