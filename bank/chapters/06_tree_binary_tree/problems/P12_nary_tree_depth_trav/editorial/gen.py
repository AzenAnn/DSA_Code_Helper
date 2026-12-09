import os
import random
import sys


def format_nary(children) -> str:
    n = len(children) - 1
    lines = [str(n)]
    for i in range(1, n + 1):
        ch = children[i]
        if ch:
            lines.append(f"{len(ch)} " + " ".join(map(str, ch)))
        else:
            lines.append("0")
    return "\n".join(lines) + "\n"


def permute_nonroot(children, rng: random.Random, shuffle_child_order: bool = True):
    n = len(children) - 1
    if n <= 1:
        return children
    perm = [0, 1] + list(range(2, n + 1))
    sub = perm[2:]
    rng.shuffle(sub)
    perm[2:] = sub
    nch = [[] for _ in range(n + 1)]
    for old in range(1, n + 1):
        nw = perm[old]
        lst = [perm[c] for c in children[old]]
        if shuffle_child_order and len(lst) > 1:
            rng.shuffle(lst)
        nch[nw] = lst
    return nch


def gen_star(n: int, rng: random.Random):
    ch = [[] for _ in range(n + 1)]
    ch[1] = list(range(2, n + 1))
    ch = permute_nonroot(ch, rng, shuffle_child_order=True)
    return format_nary(ch)


def gen_k_ary(k: int, levels: int, rng: random.Random):
    n = (k**levels - 1) // (k - 1)
    ch = [[] for _ in range(n + 1)]
    nxt = 2
    for u in range(1, n + 1):
        for _ in range(k):
            if nxt <= n:
                ch[u].append(nxt)
                nxt += 1
    ch = permute_nonroot(ch, rng, shuffle_child_order=False)
    return format_nary(ch)


def gen_chain(n: int, rng: random.Random):
    ch = [[] for _ in range(n + 1)]
    for i in range(1, n):
        ch[i].append(i + 1)
    ch = permute_nonroot(ch, rng, shuffle_child_order=False)
    return format_nary(ch)


def gen_random_nary(n: int, rng: random.Random, max_deg: int):
    ch = [[] for _ in range(n + 1)]
    available = [1]
    for i in range(2, n + 1):
        idx = rng.randrange(len(available))
        p = available[idx]
        ch[p].append(i)
        if len(ch[p]) >= max_deg:
            available[idx] = available[-1]
            available.pop()
        available.append(i)
    ch = permute_nonroot(ch, rng, shuffle_child_order=True)
    return format_nary(ch)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260612)

    cases = [
        ("01", "7\n3 2 3 4\n2 5 6\n0\n1 7\n0\n0\n0\n"),
        ("02", "1\n0\n"),
        ("03", gen_star(10, rng)),
        ("04", gen_k_ary(3, 4, rng)),
        ("05", gen_random_nary(20, rng, 5)),
        ("06", gen_chain(500, rng)),
        ("07", gen_star(5000, rng)),
        ("08", gen_chain(15000, rng)),
        ("09", gen_random_nary(15000, rng, 3)),
        ("10", gen_random_nary(15000, rng, 12)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
