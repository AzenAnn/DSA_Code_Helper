import os
import random
import sys


def format_tree(vals, lc, rc) -> str:
    n = len(vals) - 1
    if n == 0:
        return "0\n"
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{vals[i]} {lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def permute_nonroot(vals, lc, rc, rng: random.Random):
    n = len(vals) - 1
    if n <= 1:
        return vals, lc, rc
    perm = [0, 1] + list(range(2, n + 1))
    sub = perm[2:]
    rng.shuffle(sub)
    perm[2:] = sub
    nvals = [0] * (n + 1)
    nlc = [0] * (n + 1)
    nrc = [0] * (n + 1)
    for old in range(1, n + 1):
        nw = perm[old]
        nvals[nw] = vals[old]
        nlc[nw] = perm[lc[old]] if lc[old] else 0
        nrc[nw] = perm[rc[old]] if rc[old] else 0
    return nvals, nlc, nrc


def gen_complete(n: int, rng: random.Random, shuffle_ids: bool = True):
    vals = [0] + [rng.randint(-1000, 1000) for _ in range(n)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    if shuffle_ids:
        vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def gen_chain(n: int, rng: random.Random):
    vals = [0] + [rng.randint(-5000, 5000) for _ in range(n)]
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if rng.randrange(2) == 0:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def gen_random(n: int, rng: random.Random, val_lo=-10000, val_hi=10000):
    vals = [0] + [rng.randint(val_lo, val_hi) for _ in range(n)]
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
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260606)

    cases = [
        ("01", "5\n3 2 3\n9 0 0\n20 4 5\n15 0 0\n7 0 0\n"),
        ("02", "0\n"),
        ("03", "1\n-42 0 0\n"),
        ("04", gen_complete(15, rng, shuffle_ids=False)),
        ("05", gen_random(30, rng, -5, 5)),
        ("06", gen_chain(500, rng)),
        ("07", gen_complete(1000, rng, shuffle_ids=True)),
        ("08", gen_random(4000, rng)),
        ("09", gen_chain(10000, rng)),
        ("10", gen_random(12000, rng, -999, 999)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
