import os
import random
import sys


def write_case(out_dir: str, cid: str, p: int, arr: list[int]) -> None:
    content = f"{len(arr)} {p}\n" + " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260207)

    # 01: basic sample
    write_case(out_dir, "01", 3, [1, 2, 3, 4, 5, 6, 7])

    # 02: p > n
    write_case(out_dir, "02", 7, [10, 20, 30, 40, 50])

    # 03: p = 0
    write_case(out_dir, "03", 0, [5, 4, 3, 2, 1, 0])

    # 04: p is a multiple of n
    write_case(out_dir, "04", 24, [11, 22, 33, 44, 55, 66, 77, 88])

    # 05: single element with huge p
    write_case(out_dir, "05", 1000000000, [42])

    # 06: p = n - 1 (equivalent to right rotate by 1)
    write_case(out_dir, "06", 9, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])

    # 07: negatives and 32-bit extremes
    write_case(
        out_dir,
        "07",
        5,
        [-1000000000, -500, 0, 123, 1000000000, -1, 999, 0, -999, 7, 8, 9],
    )

    # 08: huge p = 10^9 on medium array
    write_case(out_dir, "08", 1000000000, [rng.randint(-10000, 10000) for _ in range(5000)])

    # 09: large odd length with large prime p
    write_case(out_dir, "09", 999999937, [rng.randint(-999, 999) for _ in range(29999)])

    # 10: max n = 50000 (values in [0, 999] so file size ~195 KB <= 250 KB)
    write_case(out_dir, "10", 123456789, [rng.randint(0, 999) for _ in range(50000)])


if __name__ == "__main__":
    main()
