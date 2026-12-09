import os
import random
import sys


def format_seq(seq) -> str:
    if not seq:
        return "0\n"
    return f"{len(seq)}\n" + " ".join(map(str, seq)) + "\n"


def gen_alternating(n: int):
    # Alternating from outside in: 1, n, 2, n-1, ... heavily triggers LR and RL rotations
    res = []
    l, r = 1, n
    while l <= r:
        res.append(l)
        if l != r:
            res.append(r)
        l += 1
        r -= 1
    return res


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260611)

    # Case 03: explicitly triggers LL, RR, LR, RL
    case03 = [30, 20, 10, 40, 50, 45, 25, 28, 5, 8]

    # Case 07: negative and extreme int values
    case07 = rng.sample(range(-50000, 50000), 998)
    case07.extend([-2147483648, 2147483647])
    rng.shuffle(case07)

    # Case 10: large random sequence n=20000
    case10 = rng.sample(range(-100000, 100000), 20000)

    cases = [
        ("01", format_seq([10, 20, 30, 25, 28])),
        ("02", format_seq([])),
        ("03", format_seq(case03)),
        ("04", format_seq(list(range(1, 16)))),
        ("05", format_seq(list(range(15, 0, -1)))),
        ("06", format_seq(gen_alternating(200))),
        ("07", format_seq(case07)),
        ("08", format_seq(list(range(1, 15001)))),
        ("09", format_seq(list(range(15000, 0, -1)))),
        ("10", format_seq(case10)),
    ]

    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
