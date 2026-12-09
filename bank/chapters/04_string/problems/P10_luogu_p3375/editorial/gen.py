import os
import random
import sys


def write_case(out_dir: str, cid: str, s1: str, s2: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s1}\n{s2}\n")


def fib_str(k: int) -> str:
    a, b = "A", "B"
    for _ in range(k):
        a, b = b, b + a
    return b


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260410)

    # 01: sample
    write_case(out_dir, "01", "ABABABC", "ABA")
    # 02: no match
    write_case(out_dir, "02", "ABCDEFGABCDEFG", "ABAB")
    # 03: pattern longer than text
    write_case(out_dir, "03", "ABA", "ABABABA")
    # 04: single char pattern
    write_case(out_dir, "04", "AAABAAA", "A")
    # 05: exact match with rich border
    write_case(out_dir, "05", "ABACABABACABA", "ABACABABACABA")
    # 06: fibonacci strings
    write_case(out_dir, "06", fib_str(15), fib_str(9))
    # 07: periodic high overlap
    write_case(out_dir, "07", "ABAB" * 250 + "A", "ABABAB")

    # 08: random large text with planted hits (100KB)
    s8_list = [rng.choice("ABCD") for _ in range(100000)]
    pat8 = "".join(rng.choice("EFGH") for _ in range(5000))
    for pos in [100, 12345, 50000, 94999]:
        s8_list[pos : pos + len(pat8)] = list(pat8)
    write_case(out_dir, "08", "".join(s8_list), pat8)

    # 09: anti-BF no match (|s1|=150000, |s2|=25000)
    # pi output size: sum len(0..24998) + spaces ~ 139 KB <= 200 KB
    write_case(out_dir, "09", "A" * 150000, "A" * 24999 + "B")

    # 10: anti-BF multiple matches (|s1|=140000, |s2|=20000)
    s10 = ("A" * 19999 + "B") * 7
    t10 = "A" * 19999 + "B"
    write_case(out_dir, "10", s10, t10)


if __name__ == "__main__":
    main()
