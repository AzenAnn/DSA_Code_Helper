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
    rng = random.Random(20260802)

    # 01: basic with duplicates
    write_case(out_dir, "01", [5, 4, 2, 6, 3, 1, 4, 2])

    # 02: all equal -> 0 inversions
    write_case(out_dir, "02", [7] * 25)

    # 03: single element (n=1) -> 0 inversions
    write_case(out_dir, "03", [-1000000000])

    # 04: extremes, negatives, equal blocks descending
    write_case(out_dir, "04", [1000000000, 1000000000, 5, 5, 0, 0, -5, -1000000000, -1000000000])

    # 05: medium random with negatives & duplicates (n=5000)
    write_case(out_dir, "05", [rng.randint(-500, 500) for _ in range(5000)])

    # 06: two sorted halves swapped -> 10000*10000 = 1e8 inversions (n=20000)
    write_case(out_dir, "06", list(range(10000, 20000)) + list(range(0, 10000)))

    # 07: sawtooth alternating sequence (n=30000)
    write_case(out_dir, "07", [100 - (i % 101) for i in range(30000)])

    # 08: large full-range random (n=21000, ~220KB in & out)
    write_case(out_dir, "08", [rng.randint(-10**9, 10**9) for _ in range(21000)])

    # 09: large strictly descending (n=40000, ~225KB in & out, inversions = 799980000)
    write_case(out_dir, "09", list(range(40000, 0, -1)))

    # 10: 100000 elements descending in 10 digit blocks -> 4,500,000,000 inversions (> 2^32!)
    # Both .in and .out are ~200KB (<= 250KB) AND tests equal-does-not-count + long long overflow!
    arr10 = []
    for d in range(9, -1, -1):
        arr10.extend([d] * 10000)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
