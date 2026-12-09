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
    rng = random.Random(20260132)

    # 01
    write_case(out_dir, "01", [9, 5, 6, 8, 9])

    # 02: n=3
    write_case(out_dir, "02", [10, 0, 7])

    # 03: all zeros
    write_case(out_dir, "03", [0] * 10)

    # 04: all 10s
    write_case(out_dir, "04", [10] * 15)

    # 05: multiple mins and maxes
    write_case(out_dir, "05", [0, 0, 0, 5, 10, 10, 10])

    # 06: exact integer average 5.00
    write_case(out_dir, "06", [1, 4, 5, 6, 9])

    # 07: descending
    write_case(out_dir, "07", [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0])

    # 08: n=200 uniform
    write_case(out_dir, "08", [rng.randint(0, 10) for _ in range(200)])

    # 09: n=500 skewed 0/10
    write_case(out_dir, "09", [0 if rng.random() < 0.4 else (10 if rng.random() < 0.7 else rng.randint(1, 9)) for _ in range(500)])

    # 10: n=1000 max constraint
    write_case(out_dir, "10", [rng.randint(0, 10) for _ in range(1000)])


if __name__ == "__main__":
    main()
