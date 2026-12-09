import os
import random
import sys


def gen_random_tree(n: int, rng: random.Random):
    if n == 0:
        return [], []
    # Build random binary tree iteratively using available child slots
    vals = list(range(-n // 2, n - n // 2))
    rng.shuffle(vals)
    left = [-1] * n
    right = [-1] * n
    slots = [(0, 0), (0, 1)]  # (node_idx, 0=left/1=right)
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

    # Iterative preorder
    pre = []
    st = [0]
    while st:
        u = st.pop()
        pre.append(vals[u])
        if right[u] != -1:
            st.append(right[u])
        if left[u] != -1:
            st.append(left[u])

    # Iterative inorder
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


def format_case(pre, ino) -> str:
    n = len(pre)
    if n == 0:
        return "0\n"
    return f"{n}\n{' '.join(map(str, pre))}\n{' '.join(map(str, ino))}\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260601)

    # 01: Basic small tree
    c1_pre = [1, 2, 4, 5, 3, 6]
    c1_in = [4, 2, 5, 1, 3, 6]

    # 02: Empty tree boundary
    c2_pre, c2_in = [], []

    # 03: Left-skewed + right-skewed chain (n=2000)
    # Build a zigzag / skewed tree of depth 2000
    n3 = 2000
    vals3 = [i * 3 - 3000 for i in range(1, n3 + 1)]
    # Pure right-skewed: pre == in
    c3_pre = vals3[:]
    c3_in = vals3[:]

    # 04: Large random binary tree (n=50000)
    c4_pre, c4_in = gen_random_tree(50000, rng)

    cases = [
        ("01", format_case(c1_pre, c1_in)),
        ("02", format_case(c2_pre, c2_in)),
        ("03", format_case(c3_pre, c3_in)),
        ("04", format_case(c4_pre, c4_in)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
