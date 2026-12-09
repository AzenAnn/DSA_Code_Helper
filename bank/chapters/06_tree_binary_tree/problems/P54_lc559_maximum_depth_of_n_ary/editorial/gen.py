import os
import random
import sys


def format_nary_no_val(n, children):
    lines = [str(n)]
    for i in range(1, n + 1):
        ch = children[i]
        if ch:
            lines.append(f"{len(ch)} " + " ".join(map(str, ch)))
        else:
            lines.append("0")
    return "\n".join(lines) + "\n"


def make_random_nary(rng, n, window=None):
    children = [[] for _ in range(n + 1)]
    perm = [1] + list(range(2, n + 1))
    tail = perm[1:]
    rng.shuffle(tail)
    perm[1:] = tail
    for idx in range(1, n):
        u = perm[idx]
        lo = 0 if window is None else max(0, idx - window)
        p = perm[rng.randint(lo, idx - 1)]
        children[p].append(u)
    return n, children


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260654)

    # 01: LC 559 sample 1
    c1 = (6, [[], [2, 3, 4], [5, 6], [], [], [], []])

    # 02: Empty tree
    c2 = (0, [[]])

    # 03: Single node
    c3 = (1, [[], []])

    # 04: LC 559 sample 2 (depth 5)
    ch4 = [[] for _ in range(15)]
    ch4[1] = [2, 3, 4, 5]
    ch4[3] = [6, 7]
    ch4[4] = [8]
    ch4[5] = [9, 10]
    ch4[7] = [11]
    ch4[8] = [12]
    ch4[9] = [13]
    ch4[11] = [14]
    c4 = (14, ch4)

    # 05: Star tree n=5000 (depth 2)
    ch5 = [[] for _ in range(5001)]
    ch5[1] = list(range(2, 5001))
    c5 = (5000, ch5)

    # 06: Full 4-ary tree n=341 (1 + 4 + 16 + 64 + 256, depth 5)
    ch6 = [[] for _ in range(342)]
    nxt = 2
    for i in range(1, 342):
        for _ in range(4):
            if nxt <= 341:
                ch6[i].append(nxt)
                nxt += 1
    c6 = (341, ch6)

    # 07: Broom tree n=4000 (chain of 2500 + star of 1500 at root)
    ch7 = [[] for _ in range(4001)]
    ch7[1] = [2] + list(range(2501, 4001))
    for i in range(2, 2500):
        ch7[i] = [i + 1]
    c7 = (4000, ch7)

    # 08: Pure chain n=10000 (depth 10000)
    ch8 = [[] for _ in range(10001)]
    order8 = [1] + list(range(2, 10001))
    tail8 = order8[1:]
    rng.shuffle(tail8)
    order8[1:] = tail8
    for i in range(9999):
        ch8[order8[i]] = [order8[i + 1]]
    c8 = (10000, ch8)

    # 09: Wide shallow random n=8000
    c9 = make_random_nary(rng, 8000, window=None)

    # 10: Max size medium-depth random n=10000
    c10 = make_random_nary(rng, 10000, window=50)

    for idx, (n, ch) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_nary_no_val(n, ch))


if __name__ == "__main__":
    main()
