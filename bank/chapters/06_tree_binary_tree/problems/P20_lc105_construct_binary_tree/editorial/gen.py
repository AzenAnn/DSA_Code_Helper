import os
import random
import sys


def get_pre_in(vals, lc, rc):
    pre = []
    st = [0]
    while st:
        u = st.pop()
        pre.append(str(vals[u]))
        if rc[u] != -1:
            st.append(rc[u])
        if lc[u] != -1:
            st.append(lc[u])

    ino = []
    st = []
    cur = 0
    while cur != -1 or st:
        while cur != -1:
            st.append(cur)
            cur = lc[cur]
        cur = st.pop()
        ino.append(str(vals[cur]))
        cur = rc[cur]

    return f"{len(vals)}\n" + " ".join(pre) + "\n" + " ".join(ino) + "\n"


def distinct_vals(n, rng):
    return rng.sample(range(-100000, 100001), n)


def gen_random(n, rng):
    vals = distinct_vals(n, rng)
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
    return get_pre_in(vals, lc, rc)


def gen_complete(n, rng):
    vals = distinct_vals(n, rng)
    lc = [2 * i + 1 if 2 * i + 1 < n else -1 for i in range(n)]
    rc = [2 * i + 2 if 2 * i + 2 < n else -1 for i in range(n)]
    return get_pre_in(vals, lc, rc)


def gen_chain(n, mode, rng):
    vals = distinct_vals(n, rng)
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
    return get_pre_in(vals, lc, rc)


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260620)

    cases = [
        ("01", "5\n3 9 20 15 7\n9 3 15 20 7\n"),
        ("02", "1\n-1\n-1\n"),
        ("03", gen_chain(6, "zigzag", rng)),
        ("04", gen_complete(63, rng)),
        ("05", gen_chain(1000, "left", rng)),
        ("06", gen_chain(1000, "right", rng)),
        ("07", gen_chain(1500, "zigzag", rng)),
        ("08", gen_random(4000, rng)),
        ("09", gen_chain(6000, "left", rng)),
        ("10", gen_random(8000, rng)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
