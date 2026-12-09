import os
import random
import sys


def format_case(n, k, vals, lc, rc) -> str:
    lines = [f"{n} {k}"]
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


def assign_bst_values(lc, rc, sorted_vals):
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


def gen_random_tree_shape(n: int, rng: random.Random):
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
    return lc, rc


def gen_chain_bst(n: int, k: int, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if i % 3 == 0:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    base = -n // 2
    sorted_vals = [base + i * 2 for i in range(n)]
    vals = assign_bst_values(lc, rc, sorted_vals)
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_case(n, k, vals, lc, rc)


def gen_random_bst(n: int, k: int, rng: random.Random, break_late: bool = False):
    lc, rc = gen_random_tree_shape(n, rng)
    sorted_vals = sorted(rng.sample(range(-500000, 500000), n))
    vals = assign_bst_values(lc, rc, sorted_vals)
    if break_late:
        # Find the last two nodes in inorder and swap their values so violation happens at the very end
        order = []
        st = []
        cur = 1
        while cur != 0 or st:
            while cur != 0:
                st.append(cur)
                cur = lc[cur]
            cur = st.pop()
            order.append(cur)
            cur = rc[cur]
        u, v = order[-2], order[-1]
        vals[u], vals[v] = vals[v], vals[u]
    vals, lc, rc = permute_nonroot(vals, lc, rc, rng)
    return format_case(n, k, vals, lc, rc)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260610)

    # Case 03: INT_MIN and INT_MAX
    case03 = "3 1\n0 2 3\n-2147483648 0 0\n2147483647 0 0\n"
    # Case 04: duplicate values (invalid strict BST)
    case04 = "4 2\n10 2 3\n5 4 0\n15 0 0\n5 0 0\n"
    # Case 06: single node INT_MIN
    case06 = "1 1\n-2147483648 0 0\n"

    cases = [
        ("01", "5 3\n5 2 3\n3 4 5\n7 0 0\n2 0 0\n4 0 0\n"),
        ("02", "5 2\n5 2 3\n1 0 0\n6 4 5\n4 0 0\n7 0 0\n"),
        ("03", case03),
        ("04", case04),
        ("05", gen_random_bst(15, 2, rng, break_late=True)),
        ("06", case06),
        ("07", gen_chain_bst(2000, 1999, rng)),
        ("08", gen_chain_bst(10000, 5000, rng)),
        ("09", gen_random_bst(10000, 7321, rng, break_late=False)),
        ("10", gen_random_bst(10000, 1, rng, break_late=True)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
