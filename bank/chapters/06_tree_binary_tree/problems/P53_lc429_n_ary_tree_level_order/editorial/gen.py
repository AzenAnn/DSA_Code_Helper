import os
import random
import sys


def format_nary(vals, children):
    n = len(vals)
    lines = [str(n)]
    for i in range(1, n + 1):
        ch = children[i]
        if ch:
            lines.append(f"{vals[i - 1]} {len(ch)} " + " ".join(map(str, ch)))
        else:
            lines.append(f"{vals[i - 1]} 0")
    return "\n".join(lines) + "\n"


def make_random_nary(rng, n, max_parent_window=None, shuffle_children=True):
    children = [[] for _ in range(n + 1)]
    perm = [1] + list(range(2, n + 1))
    if shuffle_children:
        tail = perm[1:]
        rng.shuffle(tail)
        perm[1:] = tail
    for idx in range(1, n):
        u = perm[idx]
        lo = 0 if max_parent_window is None else max(0, idx - max_parent_window)
        p = perm[rng.randint(lo, idx - 1)]
        children[p].append(u)
    if shuffle_children:
        for i in range(1, n + 1):
            rng.shuffle(children[i])
    vals = [rng.randint(-10000, 10000) for _ in range(n)]
    return vals, children


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260653)

    # 01: LC 429 sample 1
    c1 = ([1, 3, 2, 4, 5, 6], [[], [2, 3, 4], [5, 6], [], [], [], []])

    # 02: Empty tree
    c2 = ([], [[]])

    # 03: Single node negative val
    c3 = ([-42], [[], []])

    # 04: LC 429 sample 2 (n=14)
    ch4 = [[] for _ in range(15)]
    ch4[1] = [2, 3, 4, 5]
    ch4[3] = [6, 7]
    ch4[4] = [8]
    ch4[5] = [9, 10]
    ch4[7] = [11]
    ch4[8] = [12]
    ch4[9] = [13]
    ch4[11] = [14]
    c4 = (list(range(1, 15)), ch4)

    # 05: Star tree n=1001
    ch5 = [[] for _ in range(1002)]
    ch5[1] = list(range(1001, 1, -1))
    vals5 = [rng.randint(-500, 500) for _ in range(1001)]
    c5 = (vals5, ch5)

    # 06: Long chain n=2000
    ch6 = [[] for _ in range(2001)]
    for i in range(1, 2000):
        ch6[i] = [i + 1]
    vals6 = [rng.randint(-10000, 10000) for _ in range(2000)]
    c6 = (vals6, ch6)

    # 07: Full 3-ary tree n=121 with duplicate negative values
    ch7 = [[] for _ in range(122)]
    nxt = 2
    for i in range(1, 122):
        for _ in range(3):
            if nxt <= 121:
                ch7[i].append(nxt)
                nxt += 1
    vals7 = [rng.choice([-10, -5, 0, 5, 10]) for _ in range(121)]
    c7 = (vals7, ch7)

    # 08: Non-increasing child order, n=2000
    c8 = make_random_nary(rng, 2000, max_parent_window=30, shuffle_children=True)

    # 09: Wide shallow tree, n=6000
    c9 = make_random_nary(rng, 6000, max_parent_window=None, shuffle_children=True)

    # 10: Max size n=10000
    c10 = make_random_nary(rng, 10000, max_parent_window=200, shuffle_children=True)

    for idx, (vals, ch) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_nary(vals, ch))


if __name__ == "__main__":
    main()
