import os
import random
import sys

MOD = 10**9 + 7


def fmt_case(n: int, k: int, mat) -> str:
    lines = [f"{n} {k}"]
    for row in mat:
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines) + "\n"


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260514)

    # 01: sample 2x2 k=3
    c01 = fmt_case(2, 3, [[1, 1], [1, 0]])
    # 02: k=0 identity
    c02 = fmt_case(4, 0, [[rng.randint(0, 1000) for _ in range(4)] for _ in range(4)])
    # 03: n=1, k=10^12
    c03 = fmt_case(1, 10**12, [[987654321]])
    # 04: k=1 large values near MOD-1
    c04 = fmt_case(5, 1, [[MOD - 1 - (i * 5 + j) for j in range(5)] for i in range(5)])
    # 05: Fibonacci 2x2 k=10^12
    c05 = fmt_case(2, 10**12, [[1, 1], [1, 0]])
    # 06: nilpotent upper-triangular n=10, k=10
    m06 = [[rng.randint(1, 1000) if j > i else 0 for j in range(10)] for i in range(10)]
    c06 = fmt_case(10, 10, m06)
    # 07: permutation matrix n=30, k=10^12
    perm = list(range(30))
    rng.shuffle(perm)
    m07 = [[1 if j == perm[i] else 0 for j in range(30)] for i in range(30)]
    c07 = fmt_case(30, 10**12, m07)
    # 08: n=50 random
    m08 = [[rng.randint(0, MOD - 1) for _ in range(50)] for _ in range(50)]
    c08 = fmt_case(50, 10**9 + 7, m08)
    # 09: n=80 random
    m09 = [[rng.randint(0, MOD - 1) for _ in range(80)] for _ in range(80)]
    c09 = fmt_case(80, 999999999989, m09)
    # 10: n=100, k=10^12
    m10 = [[rng.randint(0, MOD - 1) for _ in range(100)] for _ in range(100)]
    c10 = fmt_case(100, 10**12, m10)

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
