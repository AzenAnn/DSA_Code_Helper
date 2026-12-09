import os
import random
import sys


def encode_preorder_dash(vals, lc, rc):
    # Ensure single child is always on the left
    out = []
    st = [(0, 0)]
    while st:
        u, d = st.pop()
        out.append("-" * d + str(vals[u]))
        if rc[u] != -1:
            st.append((rc[u], d + 1))
        if lc[u] != -1:
            st.append((lc[u], d + 1))
    return "".join(out) + "\n"


def gen_valid_random(n, rng, max_val=10**9):
    vals = [rng.randint(1, max_val) for _ in range(n)]
    lc = [-1] * n
    rc = [-1] * n
    # Only allow attaching right child if left child already exists!
    avail = [0]
    for i in range(1, n):
        pick = rng.randrange(len(avail))
        p = avail[pick]
        if lc[p] == -1:
            lc[p] = i
        else:
            rc[p] = i
            avail[pick] = avail[-1]
            avail.pop()
        avail.append(i)
    return encode_preorder_dash(vals, lc, rc)


def gen_perfect(n, rng, max_val=10000):
    vals = [rng.randint(1, max_val) for _ in range(n)]
    lc = [2 * i + 1 if 2 * i + 1 < n else -1 for i in range(n)]
    rc = [2 * i + 2 if 2 * i + 2 < n else -1 for i in range(n)]
    return encode_preorder_dash(vals, lc, rc)


def gen_left_chain(n, rng):
    vals = [rng.randint(1, 10**9) for _ in range(n)]
    lc = [i + 1 if i + 1 < n else -1 for i in range(n)]
    rc = [-1] * n
    return encode_preorder_dash(vals, lc, rc)


def gen_deep_left_shallow_right(rng):
    # root 0 has left chain of 80 nodes and right subtree of 20 nodes
    n = 101
    vals = [rng.randint(1, 100000) for _ in range(n)]
    lc = [-1] * n
    rc = [-1] * n
    for i in range(80):
        lc[i] = i + 1
    rc[0] = 81
    for i in range(81, 100):
        lc[i] = i + 1
    return encode_preorder_dash(vals, lc, rc)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260618)

    cases = [
        ("01", "1-2--3--4-5--6--7\n"),
        ("02", "1-2--3---4-5--6---7\n"),
        ("03", "1000000000\n"),
        ("04", "1-401--349---90--88\n"),
        ("05", gen_deep_left_shallow_right(rng)),
        ("06", gen_left_chain(200, rng)),
        ("07", gen_perfect(255, rng)),
        ("08", gen_left_chain(450, rng)),
        ("09", gen_valid_random(600, rng)),
        ("10", gen_valid_random(1000, rng)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
