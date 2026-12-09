import os
import random
import sys
from collections import deque

def serialize_level_order(vals, left, right, keep_trailing=False):
    n = len(vals)
    if n == 0:
        return []
    out = []
    q = deque([0])
    while q:
        u = q.popleft()
        if u == -1:
            out.append("null")
        else:
            out.append(str(vals[u]))
            q.append(left[u])
            q.append(right[u])
    if not keep_trailing:
        while out and out[-1] == "null":
            out.pop()
    return out


def format_level_input(tokens):
    if not tokens:
        return "0\n"
    return f"{len(tokens)}\n" + " ".join(tokens) + "\n"


def gen_random_tree(n, rng, lo=-1000, hi=1000):
    vals = [rng.randint(lo, hi) for _ in range(n)]
    left = [-1] * n
    right = [-1] * n
    slots = [(0, 0), (0, 1)]
    for i in range(1, n):
        pick = rng.randrange(len(slots))
        p, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        if side == 0:
            left[p] = i
        else:
            right[p] = i
        slots.append((i, 0))
        slots.append((i, 1))
    return vals, left, right


def gen_complete_tree(n, rng, lo=-500, hi=500):
    vals = [rng.randint(lo, hi) for _ in range(n)]
    left = [2 * i + 1 if 2 * i + 1 < n else -1 for i in range(n)]
    right = [2 * i + 2 if 2 * i + 2 < n else -1 for i in range(n)]
    return vals, left, right


def gen_skewed_tree(n, mode, rng, lo=-1000, hi=1000):
    vals = [rng.randint(lo, hi) for _ in range(n)]
    left = [-1] * n
    right = [-1] * n
    for i in range(n - 1):
        if mode == "left":
            left[i] = i + 1
        elif mode == "right":
            right[i] = i + 1
        else:
            if i % 2 == 0:
                left[i] = i + 1
            else:
                right[i] = i + 1
    return vals, left, right

def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260627)

    c4_v, c4_l, c4_r = gen_complete_tree(63, rng, -1000, 1000)
    c5_v, c5_l, c5_r = gen_skewed_tree(500, "left", rng, -10000, 10000)
    c6_v, c6_l, c6_r = gen_skewed_tree(500, "right", rng, -10000, 10000)
    c7_v, c7_l, c7_r = gen_skewed_tree(1000, "zigzag", rng, -10000, 10000)
    # Case 8: deep left subtree peeking below shallower right subtree
    n8 = 1500
    c8_v = [rng.randint(-10000, 10000) for _ in range(n8)]
    c8_l = [-1] * n8
    c8_r = [-1] * n8
    c8_l[0] = 1
    c8_r[0] = 1001
    for i in range(1, 1000):
        c8_l[i] = i + 1
    for i in range(1001, n8 - 1):
        c8_r[i] = i + 1
    c9_v, c9_l, c9_r = gen_random_tree(5000, rng, -100000, 100000)
    c10_v, c10_l, c10_r = gen_random_tree(10000, rng, -100000, 100000)

    cases = [
        ("01", '7\n1 2 3 null 5 null 4\n'),
        ("02", "0\n"),
        ("03", '5\n1 2 3 4 null\n'),
        ("04", format_level_input(serialize_level_order(c4_v, c4_l, c4_r))),
        ("05", format_level_input(serialize_level_order(c5_v, c5_l, c5_r))),
        ("06", format_level_input(serialize_level_order(c6_v, c6_l, c6_r))),
        ("07", format_level_input(serialize_level_order(c7_v, c7_l, c7_r))),
        ("08", format_level_input(serialize_level_order(c8_v, c8_l, c8_r))),
        ("09", format_level_input(serialize_level_order(c9_v, c9_l, c9_r))),
        ("10", format_level_input(serialize_level_order(c10_v, c10_l, c10_r))),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
