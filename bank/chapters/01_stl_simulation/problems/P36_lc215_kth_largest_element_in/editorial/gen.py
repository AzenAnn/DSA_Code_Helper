import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260136)

    # 01: LC example 1
    write_case(out_dir, "01", 2, [3, 2, 1, 5, 6, 4])

    # 02: LC example 2 with duplicates
    write_case(out_dir, "02", 4, [3, 2, 3, 1, 2, 4, 5, 5, 6])

    # 03: negatives & k=1
    write_case(out_dir, "03", 1, [-10, -3, -99, 0, -1, -50, -3])

    # 04: n=1 boundary with extreme negative
    write_case(out_dir, "04", 1, [-10000])

    # 05: k=n all negatives
    write_case(out_dir, "05", 8, [-5, -100, -9999, -10000, -1, -42, -9999, -2])

    # 06: all identical
    write_case(out_dir, "06", 1234, [777] * 3000)

    # 07: two distinct values bimodal
    c07 = [-10000] * 1500 + [10000] * 1500
    rng.shuffle(c07)
    write_case(out_dir, "07", 1501, c07)

    # 08: ascending + descending blocks (n=20000)
    c08 = [i - 10000 for i in range(10000)] + [10000 - i for i in range(10000)]
    write_case(out_dir, "08", 6543, c08)

    # 09: dense duplicates in narrow range (n=25000)
    c09 = [rng.randint(-50, 50) for _ in range(25000)]
    write_case(out_dir, "09", 12500, c09)

    # 10: large random full range (n=28000, <= 185 KB)
    c10 = [rng.randint(-10000, 10000) for _ in range(28000)]
    write_case(out_dir, "10", 9999, c10)


if __name__ == "__main__":
    main()
