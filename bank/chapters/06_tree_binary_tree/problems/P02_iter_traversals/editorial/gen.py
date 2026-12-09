import os
import random
import string
import sys

ALPHABET = string.ascii_uppercase + string.ascii_lowercase + string.digits


def serialize_tree(chars, left, right) -> str:
    out = []
    # Iterative preorder with '#'
    st = [0]
    while st:
        u = st.pop()
        if u == -1:
            out.append("#")
            continue
        out.append(chars[u])
        st.append(right[u])
        st.append(left[u])
    return "".join(out)


def gen_random_tree_str(n: int, rng: random.Random) -> str:
    if n == 0:
        return "#"
    chars = [ALPHABET[rng.randrange(len(ALPHABET))] for _ in range(n)]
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
    return serialize_tree(chars, left, right)


def gen_skewed_str(n: int, rng: random.Random) -> str:
    chars = [ALPHABET[i % len(ALPHABET)] for i in range(n)]
    left = [-1] * n
    right = [-1] * n
    for i in range(n - 1):
        if i % 3 == 0:
            right[i] = i + 1
        else:
            left[i] = i + 1
    return serialize_tree(chars, left, right)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260602)

    cases = [
        ("01", "AB#D##C##\n"),
        ("02", "#\n"),
        ("03", gen_skewed_str(400, rng) + "\n"),
        ("04", gen_random_tree_str(10000, rng) + "\n"),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
