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


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260628)

    cases = []
    # 01: sample
    cases.append(("01", "5\n3 2 3\n9 0 0\n20 4 5\n15 0 0\n7 0 0\n"))
    # 02: single node negative
    cases.append(("02", "1\n-123456 0 0\n"))
    # 03: int overflow trap
    vals3 = [0, 2147483647, 2147483647, 2147483647, -2147483648, -2147483648, -2147483648, -2147483647]
    lc3 = [0, 2, 4, 6, 0, 0, 0, 0]
    rc3 = [0, 3, 5, 7, 0, 0, 0, 0]
    cases.append(("03", fmt(vals3, lc3, rc3)))
    # 04: perfect binary tree n=15
    def val4(i, r):
        lv = i.bit_length()
        return r.randint(1, 100) if lv % 2 == 1 else -r.randint(1, 100)
    cases.append(("04", fmt(*build_complete(15, rng, val4, shuffle_ids=False))))
    # 05: chain n=50
    cases.append(("05", fmt(*build_chain(50, rng, "zig", lambda i, r: r.randint(-500, 500)))))
    # 06: repeating decimal precision
    cases.append(("06", fmt(*build_random_tree(25, rng, lambda i, r: r.randint(-20, 20)))))
    # 07: zeros and large values n=300
    def val7(i, r):
        t = r.randrange(4)
        if t == 0:
            return 0
        if t == 1:
            return 2147483647
        if t == 2:
            return -2147483648
        return r.randint(-1000000, 1000000)
    cases.append(("07", fmt(*build_random_tree(300, rng, val7))))
    # 08: medium random n=2000
    cases.append(("08", fmt(*build_random_tree(2000, rng, lambda i, r: r.randint(-100000, 100000)))))
    # 09: deep chain n=6000
    cases.append(("09", fmt(*build_chain(6000, rng, "zig", lambda i, r: r.randint(-9999, 9999)))))
    # 10: large random n=7500 with full 32-bit range
    cases.append(("10", fmt(*build_random_tree(7500, rng, lambda i, r: r.randint(-2147483648, 2147483647)))))

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
