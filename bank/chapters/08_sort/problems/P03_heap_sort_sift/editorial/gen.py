import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260803)

    # 01: textbook classic 10 elements
    write_case(out_dir, "01", [1, 2, 9, 11, 4, 6, 8, 10, 16, 5])

    # 02: textbook second example with duplicate
    write_case(out_dir, "02", [49, 38, 65, 97, 76, 13, 27, 49])

    # 03: n=1 minimum boundary
    write_case(out_dir, "03", [1000000000])

    # 04: already a max-heap (strictly descending) + negatives + duplicates
    write_case(out_dir, "04", [100, 90, 90, 80, 70, 50, 50, 0, -10, -100, -1000000000])

    # 05: ascending with negatives (n=1000, worst-case build-heap sift)
    write_case(out_dir, "05", [i * 3 - 1500 for i in range(1000)])

    # 06: full complete binary tree size n = 2^10 - 1 = 1023
    write_case(out_dir, "06", [rng.randint(-5000, 5000) for _ in range(1023)])

    # 07: heavy duplicates + extremes (n=5000)
    vals7 = [-10**9, -1, 0, 1, 10**9, 42, -42]
    write_case(out_dir, "07", [rng.choice(vals7) for _ in range(5000)])

    # 08: large ascending (n=18000, .out has 2*n ~200KB)
    write_case(out_dir, "08", list(range(-9000, 9000)))

    # 09: large full-range random (n=11000, .out has 2*n ~230KB)
    write_case(out_dir, "09", [rng.randint(-10**9, 10**9) for _ in range(11000)])

    # 10: large heap sort stress test (n=25000, .out has 2*n ~225KB)
    write_case(out_dir, "10", [rng.randint(-999, 999) for _ in range(25000)])


if __name__ == "__main__":
    main()
