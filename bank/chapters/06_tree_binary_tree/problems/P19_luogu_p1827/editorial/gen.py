import os
import random
import string
import sys


def traversals(chars, lc, rc):
    pre, ino = [], []

    def dfs(u):
        if u == -1:
            return
        pre.append(chars[u])
        dfs(lc[u])
        ino.append(chars[u])
        dfs(rc[u])

    dfs(0)
    return "".join(ino) + "\n" + "".join(pre) + "\n"


def gen_random(n, rng):
    chars = list(string.ascii_uppercase[:n])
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
    return traversals(chars, lc, rc)


def gen_complete(n, rng):
    chars = list(string.ascii_uppercase[:n])
    rng.shuffle(chars)
    lc = [2 * i + 1 if 2 * i + 1 < n else -1 for i in range(n)]
    rc = [2 * i + 2 if 2 * i + 2 < n else -1 for i in range(n)]
    return traversals(chars, lc, rc)


def gen_chain(n, mode, rng):
    chars = list(string.ascii_uppercase[:n])
    rng.shuffle(chars)
    lc = [-1] * n
    rc = [-1] * n
    for i in range(n - 1):
        if mode == "left":
            lc[i] = i + 1
        elif mode == "right":
            rc[i] = i + 1
        else:
            if i % 2 == 0:
                lc[i] = i + 1
            else:
                rc[i] = i + 1
    return traversals(chars, lc, rc)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260619)

    cases = [
        ("01", "ABEDFCHG\nCBADEFGH\n"),
        ("02", "Z\nZ\n"),
        ("03", "BA\nAB\n"),
        ("04", "AB\nAB\n"),
        ("05", gen_complete(15, rng)),
        ("06", gen_chain(20, "left", rng)),
        ("07", gen_chain(20, "right", rng)),
        ("08", gen_chain(26, "zigzag", rng)),
        ("09", gen_complete(26, rng)),
        ("10", gen_random(26, rng)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
