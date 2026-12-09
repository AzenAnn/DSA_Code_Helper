import os
import random
import sys


def format_tree(lc, rc):
    n = len(lc) - 1
    lines = [str(n)]
    for i in range(1, n + 1):
        lines.append(f"{lc[i]} {rc[i]}")
    return "\n".join(lines) + "\n"


def gen_random(n, rng, shuffle_ids=False):
    perm = list(range(1, n + 1))
    if shuffle_ids and n > 1:
        rest = perm[1:]
        rng.shuffle(rest)
        perm = [1] + rest
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    slots = [(perm[0], 0), (perm[0], 1)]
    for idx in range(1, n):
        node = perm[idx]
        pick = rng.randrange(len(slots))
        p, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        if side == 0:
            lc[p] = node
        else:
            rc[p] = node
        slots.append((node, 0))
        slots.append((node, 1))
    return format_tree(lc, rc)


def gen_perfect(n):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n + 1):
        if 2 * i <= n:
            lc[i] = 2 * i
        if 2 * i + 1 <= n:
            rc[i] = 2 * i + 1
    return format_tree(lc, rc)


def gen_chain(n, mode):
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    for i in range(1, n):
        if mode == "left":
            lc[i] = i + 1
        elif mode == "right":
            rc[i] = i + 1
        else:
            if i % 2 == 1:
                lc[i] = i + 1
            else:
                rc[i] = i + 1
    return format_tree(lc, rc)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260616)

    cases = [
        ("01", "7\n2 7\n3 6\n4 5\n0 0\n0 0\n0 0\n0 0\n"),
        ("02", "1\n0 0\n"),
        ("03", "5\n0 2\n3 0\n0 4\n5 0\n0 0\n"),
        ("04", gen_perfect(63)),
        ("05", gen_chain(1000, "left")),
        ("06", gen_chain(1000, "right")),
        ("07", gen_random(1000, rng, shuffle_ids=True)),
        ("08", gen_chain(4000, "zigzag")),
        ("09", gen_random(6000, rng, shuffle_ids=True)),
        ("10", gen_random(10000, rng, shuffle_ids=True)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
