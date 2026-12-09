import os
import random
import sys


def traversals(vals, left, right):
    n = len(vals)
    if n == 0:
        return [], []
    # Iterative inorder
    inorder = []
    st = []
    cur = 0
    while cur != -1 or st:
        while cur != -1:
            st.append(cur)
            cur = left[cur]
        cur = st.pop()
        inorder.append(vals[cur])
        cur = right[cur]

    # Iterative postorder (reverse of root-right-left)
    postorder = []
    st = [0]
    while st:
        u = st.pop()
        postorder.append(vals[u])
        if left[u] != -1:
            st.append(left[u])
        if right[u] != -1:
            st.append(right[u])
    postorder.reverse()
    return inorder, postorder


def format_case(inorder, postorder) -> str:
    n = len(inorder)
    if n == 0:
        return "0\n"
    return f"{n}\n" + " ".join(map(str, inorder)) + "\n" + " ".join(map(str, postorder)) + "\n"


def gen_random_tree(n: int, rng: random.Random, vals=None):
    if vals is None:
        vals = list(range(1, n + 1))
        rng.shuffle(vals)
    left = [-1] * n
    right = [-1] * n
    slots = [(0, 0), (0, 1)]
    for i in range(1, n):
        idx = rng.randrange(len(slots))
        p, side = slots[idx]
        slots[idx] = slots[-1]
        slots.pop()
        if side == 0:
            left[p] = i
        else:
            right[p] = i
        slots.append((i, 0))
        slots.append((i, 1))
    return traversals(vals, left, right)


def gen_complete_tree(n: int, rng: random.Random):
    vals = list(range(1, n + 1))
    rng.shuffle(vals)
    left = [-1] * n
    right = [-1] * n
    for i in range(n):
        if 2 * i + 1 < n:
            left[i] = 2 * i + 1
        if 2 * i + 2 < n:
            right[i] = 2 * i + 2
    return traversals(vals, left, right)


def gen_chain(n: int, mode: str, rng: random.Random, negative: bool = False):
    if negative:
        vals = [i * 3 - 5000 for i in range(n)]
    else:
        vals = list(range(1, n + 1))
    rng.shuffle(vals)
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
    return traversals(vals, left, right)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260605)

    # Case 10: large random tree with mixed negative/positive/extreme values (keep <= 240 KB)
    n10 = 15000
    vals10 = list(range(-7500, 7500))
    vals10[0] = -2147483648
    vals10[-1] = 2147483647
    rng.shuffle(vals10)

    cases = [
        ("01", "6\n4 2 5 1 3 6\n4 5 2 6 3 1\n"),
        ("02", "0\n"),
        ("03", "1\n-1000000000\n-1000000000\n"),
        ("04", format_case(*gen_complete_tree(15, rng))),
        ("05", format_case(*gen_chain(500, "left", rng))),
        ("06", format_case(*gen_chain(500, "right", rng))),
        ("07", format_case(*gen_chain(2000, "zigzag", rng, negative=True))),
        ("08", format_case(*gen_chain(15000, "left", rng))),
        ("09", format_case(*gen_random_tree(15000, rng))),
        ("10", format_case(*gen_random_tree(n10, rng, vals10))),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
