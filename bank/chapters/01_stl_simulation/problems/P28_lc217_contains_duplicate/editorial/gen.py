import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260128)

    # 01: non-adjacent duplicate
    write_case(out_dir, "01", [1, 2, 3, 1])

    # 02: distinct
    write_case(out_dir, "02", [1, 2, 3, 4, 5, 6])

    # 03: n=1
    write_case(out_dir, "03", [0])

    # 04: extremes -1e9 and 1e9 with duplicate -1e9
    write_case(out_dir, "04", [-1000000000, 1000000000, 0, -999999999, 999999999, -1000000000])

    # 05: only first and last equal
    c05 = list(range(1, 501)) + [1]
    write_case(out_dir, "05", c05)

    # 06: only last two equal
    c06 = list(range(-200, 200)) + [199]
    write_case(out_dir, "06", c06)

    # 07: symmetric +/- distinct (no dup)
    c07 = []
    for i in range(1, 501):
        c07.append(i)
        c07.append(-i)
    c07.append(0)
    rng.shuffle(c07)
    write_case(out_dir, "07", c07)

    # 08: large distinct (false), n=16000
    c08 = [i * 61231 - 500000000 for i in range(16000)]
    rng.shuffle(c08)
    write_case(out_dir, "08", c08)

    # 09: large with single hidden duplicate (true), n=17000
    c09 = [i * 57103 - 450000000 for i in range(16999)]
    c09.append(c09[8499])
    rng.shuffle(c09)
    write_case(out_dir, "09", c09)

    # 10: large random with collisions, n=18000 (<= 175KB)
    c10 = [rng.randint(-10000000, 10000000) for _ in range(18000)]
    c10[12345] = c10[5432]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
