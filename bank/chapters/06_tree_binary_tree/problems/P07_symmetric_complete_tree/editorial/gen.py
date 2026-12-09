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


def gen_perfect_symmetric(depth: int, rng: random.Random, break_val: bool = False):
    n = (1 << depth) - 1
    vals = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    vals[1] = rng.randint(1, 100)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    # Assign symmetric values level by level
    for d in range(1, depth):
        start = 1 << d
        end = (1 << (d + 1)) - 1
        l, r = start, end
        while l < r:
            v = rng.randint(-500, 500)
            vals[l] = v
            vals[r] = v
            l += 1
            r -= 1
    if break_val:
        vals[n] += 1
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def gen_complete_asymmetric(n: int, rng: random.Random):
    vals = [0] + [rng.randint(-100, 100) for _ in range(n)]
    if n >= 3:
        vals[2] = 1
        vals[3] = 2
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def gen_symmetric_double_chain(half_len: int, rng: random.Random):
    # root 1 has left chain of length half_len and mirrored right chain of length half_len
    n = 1 + 2 * half_len
    vals = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    vals[1] = 0
    lc[1] = 2
    rc[1] = 3
    for step in range(half_len):
        u = 2 + 2 * step
        v = 3 + 2 * step
        val = rng.randint(-999, 999)
        vals[u] = val
        vals[v] = val
        if step + 1 < half_len:
            nu = 2 + 2 * (step + 1)
            nv = 3 + 2 * (step + 1)
            if step % 2 == 0:
                lc[u] = nu
                rc[v] = nv
            else:
                rc[u] = nu
                lc[v] = nv
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_tree(vals, lc, rc)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260607)

    # Case 07: classic non-complete trap (node 3 has right child but no left child)
    case07 = (
        "6\n"
        "1 2 3\n"
        "2 4 5\n"
        "2 0 6\n"
        "3 0 0\n"
        "4 0 0\n"
        "3 0 0\n"
    )

    cases = [
        ("01", "7\n1 2 3\n2 4 5\n2 6 7\n3 0 0\n4 0 0\n4 0 0\n3 0 0\n"),
        ("02", "5\n1 2 3\n2 4 0\n2 0 5\n3 0 0\n3 0 0\n"),
        ("03", "0\n"),
        ("04", "1\n99 0 0\n"),
        ("05", gen_perfect_symmetric(4, rng, break_val=True)),
        ("06", gen_complete_asymmetric(10, rng)),
        ("07", case07),
        ("08", gen_symmetric_double_chain(5000, rng)),
        ("09", gen_complete_asymmetric(12000, rng)),
        ("10", gen_perfect_symmetric(13, rng, break_val=False)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
