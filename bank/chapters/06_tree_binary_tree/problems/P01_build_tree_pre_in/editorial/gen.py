import os
import random
import sys


def traverse_pre_in(vals, left, right):
    if not vals:
        return [], []
    pre = []
    st = [0]
    while st:
        u = st.pop()
        pre.append(vals[u])
        if right[u] != -1:
            st.append(right[u])
        if left[u] != -1:
            st.append(left[u])
    ino = []
    st = []
    cur = 0
    while cur != -1 or st:
        while cur != -1:
            st.append(cur)
            cur = left[cur]
        cur = st.pop()
        ino.append(vals[cur])
        cur = right[cur]
    return pre, ino


def gen_random_tree(n: int, rng: random.Random, vals=None):
    if n == 0:
        return [], []
    if vals is None:
        vals = list(range(-n // 2, n - n // 2))
        rng.shuffle(vals)
    left = [-1] * n
    right = [-1] * n
    slots = [(0, 0), (0, 1)]
    for idx in range(1, n):
        pick = rng.randrange(len(slots))
        parent, side = slots[pick]
        slots[pick] = slots[-1]
        slots.pop()
        if side == 0:
            left[parent] = idx
        else:
            right[parent] = idx
        slots.append((idx, 0))
        slots.append((idx, 1))
    return traverse_pre_in(vals, left, right)


def format_case(pre, ino) -> str:
    n = len(pre)
    if n == 0:
        return "0\n"
    return f"{n}\n{' '.join(map(str, pre))}\n{' '.join(map(str, ino))}\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260601)

    # 01: basic small tree
    c1 = ([1, 2, 4, 5, 3, 6], [4, 2, 5, 1, 3, 6])

    # 02: empty tree
    c2 = ([], [])

    # 03: single node
    c3 = ([42], [42])

    # 04: perfect binary tree (63 nodes) with extreme & negative values (strictly distinct)
    n4 = 63
    vals4 = [-1000000000, 1000000000, 0] + [i * 100 - 3001 for i in range(1, n4 - 2)]
    l4 = [2 * i + 1 if 2 * i + 1 < n4 else -1 for i in range(n4)]
    r4 = [2 * i + 2 if 2 * i + 2 < n4 else -1 for i in range(n4)]
    c4 = traverse_pre_in(vals4, l4, r4)

    # 05: pure left-skewed chain (n=2000): pre == reversed(in)
    vals5 = [i * 2 - 2000 for i in range(1, 2001)]
    c5 = (vals5[:], vals5[::-1])

    # 06: pure right-skewed chain (n=2000): pre == in
    vals6 = [i * 3 - 3000 for i in range(1, 2001)]
    c6 = (vals6[:], vals6[:])

    # 07: zigzag chain (n=3000)
    n7 = 3000
    vals7 = list(range(1, n7 + 1))
    l7 = [-1] * n7
    r7 = [-1] * n7
    for i in range(n7 - 1):
        if i % 2 == 0:
            l7[i] = i + 1
        else:
            r7[i] = i + 1
    c7 = traverse_pre_in(vals7, l7, r7)

    # 08: medium random tree (n=8000)
    c8 = gen_random_tree(8000, rng)

    # 09: large extreme-value random tree (n=10000, ~215KB)
    vals9 = rng.sample(range(-1_000_000_000, 1_000_000_001), 10000)
    c9 = gen_random_tree(10000, rng, vals=vals9)

    # 10: large random binary tree (n=18000, ~205KB)
    c10 = gen_random_tree(18000, rng)

    cases = [
        ("01", c1), ("02", c2), ("03", c3), ("04", c4), ("05", c5),
        ("06", c6), ("07", c7), ("08", c8), ("09", c9), ("10", c10),
    ]
    for cid, (pre, ino) in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_case(pre, ino))


if __name__ == "__main__":
    main()
