import os
import random
import sys


def format_tree(lc, rc) -> str:
    n = len(lc) - 1
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def permute_nonroot(lc, rc, rng: random.Random):
    n = len(lc) - 1
    if n <= 1:
        return lc, rc
    perm = [0, 1] + list(range(2, n + 1))
    sub = perm[2:]
    rng.shuffle(sub)
    perm[2:] = sub
    nlc = [0] * (n + 1)
    nrc = [0] * (n + 1)
    for old in range(1, n + 1):
        nw = perm[old]
        nlc[nw] = perm[lc[old]] if lc[old] else 0
        nrc[nw] = perm[rc[old]] if rc[old] else 0
    return nlc, nrc


def gen_complete(n: int, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    lc, rc = permute_nonroot(lc, rc, rng)
    return format_tree(lc, rc)


def gen_chain(n: int, mode: str, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if mode == "left":
            lc[i] = i + 1
        elif mode == "zigzag":
            if i % 2 == 1:
                lc[i] = i + 1
            else:
                rc[i] = i + 1
    lc, rc = permute_nonroot(lc, rc, rng)
    return format_tree(lc, rc)


def gen_subtree_diameter(n: int, rng: random.Random):
    # Root 1 has short left branch of 10, right child 12 splits into two deep chains
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    lc[1] = 2
    for i in range(2, 11):
        lc[i] = i + 1
    rc[1] = 12
    rem = n - 12
    b1 = rem // 2
    b2 = rem - b1
    lc[12] = 13
    for i in range(13, 13 + b1 - 1):
        if i % 2 == 0:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    s2 = 13 + b1
    rc[12] = s2
    for i in range(s2, s2 + b2 - 1):
        if i % 2 == 0:
            rc[i] = i + 1
        else:
            lc[i] = i + 1
    lc, rc = permute_nonroot(lc, rc, rng)
    return format_tree(lc, rc)


def gen_v_tree(n: int, rng: random.Random):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    half = (n - 1) // 2
    lc[1] = 2
    for i in range(2, 1 + half):
        lc[i] = i + 1
    s2 = 2 + half
    rc[1] = s2
    for i in range(s2, n):
        rc[i] = i + 1
    lc, rc = permute_nonroot(lc, rc, rng)
    return format_tree(lc, rc)


def gen_random(n: int, rng: random.Random):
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
    lc, rc = permute_nonroot(lc, rc, rng)
    return format_tree(lc, rc)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260609)

    cases = [
        ("01", "5\n2 3\n4 5\n0 0\n0 0\n0 0\n"),
        ("02", "7\n2 0\n3 4\n5 0\n0 6\n7 0\n0 0\n0 0\n"),
        ("03", "1\n0 0\n"),
        ("04", "2\n0 2\n0 0\n"),
        ("05", gen_complete(63, rng)),
        ("06", gen_chain(500, "left", rng)),
        ("07", gen_subtree_diameter(2000, rng)),
        ("08", gen_chain(18000, "zigzag", rng)),
        ("09", gen_v_tree(16000, rng)),
        ("10", gen_random(18000, rng)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
