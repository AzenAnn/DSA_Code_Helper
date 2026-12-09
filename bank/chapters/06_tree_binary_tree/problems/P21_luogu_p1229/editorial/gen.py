import os
import random
import string
import sys

ALPHA = string.ascii_lowercase + string.ascii_uppercase


def pre_post_from_tree(chars, lc, rc):
    pre, post = [], []

    def dfs(u):
        if u == -1:
            return
        pre.append(chars[u])
        dfs(lc[u])
        dfs(rc[u])
        post.append(chars[u])

    dfs(0)
    return "".join(pre) + "\n" + "".join(post) + "\n"


def gen_full(n, rng):
    # n must be odd for strict full binary tree (every internal node has 2 children)
    chars = list(ALPHA[:n])
    rng.shuffle(chars)
    lc = [2 * i + 1 if 2 * i + 1 < n else -1 for i in range(n)]
    rc = [2 * i + 2 if 2 * i + 2 < n else -1 for i in range(n)]
    return pre_post_from_tree(chars, lc, rc)


def gen_chain(n, rng):
    chars = list(ALPHA[:n])
    rng.shuffle(chars)
    lc = [-1] * n
    rc = [-1] * n
    for i in range(n - 1):
        if rng.randrange(2) == 0:
            lc[i] = i + 1
        else:
            rc[i] = i + 1
    return pre_post_from_tree(chars, lc, rc)


def gen_random(n, rng):
    chars = list(ALPHA[:n])
    rng.shuffle(chars)
    lc = [-1] * n
    rc = [-1] * n
    slots = [(0, 0), (0, 1)]
    for i in range(1, n):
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
    return pre_post_from_tree(chars, lc, rc)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260621)

    cases = [
        ("01", "abc\ncba\n"),
        ("02", "a\na\n"),
        ("03", "ab\nba\n"),
        ("04", gen_full(15, rng)),
        ("05", gen_random(10, rng)),
        ("06", gen_random(20, rng)),
        ("07", gen_chain(26, rng)),
        ("08", gen_random(35, rng)),
        ("09", gen_random(52, rng)),
        ("10", gen_chain(52, rng)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
