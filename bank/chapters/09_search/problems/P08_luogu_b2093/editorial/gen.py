import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], x: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260908)

    # 01: official sample
    write_case(out_dir, "01", [2, 3, 6, 7, 3], 3)

    # 02: target not found
    write_case(out_dir, "02", [10, 20, 30, 40, 50], 25)

    # 03: hit at index 0
    write_case(out_dir, "03", [9, 8, 7, 9, 6, 9], 9)

    # 04: n=1 hit
    write_case(out_dir, "04", [0], 0)

    # 05: hit at very last position n-1
    arr5 = [i * 2 for i in range(50)]
    arr5[-1] = -999
    write_case(out_dir, "05", arr5, -999)

    # 06: negatives and 10^9 extremes
    arr6 = [-10**9, 0, 10**9, -10**9, 42, 10**9]
    write_case(out_dir, "06", arr6, 10**9)

    # 07: all equal -> first index is 0
    write_case(out_dir, "07", [7] * 1000, 7)

    # 08: medium unordered array hit in middle (n=5000)
    arr8 = [rng.randint(-100000, 100000) for _ in range(5000)]
    target8 = 123456
    arr8[2718] = target8
    arr8[4100] = target8
    write_case(out_dir, "08", arr8, target8)

    # 09: max n=10000 not found
    arr9 = [rng.randint(-10**9, 10**9) for _ in range(10000)]
    target9 = 987654321
    arr9 = [v if v != target9 else v - 1 for v in arr9]
    write_case(out_dir, "09", arr9, target9)

    # 10: max n=10000 multiple duplicates, first occurrence near end
    arr10 = [rng.randint(-500000, 500000) for _ in range(10000)]
    target10 = -777777
    arr10[8888] = target10
    arr10[9500] = target10
    arr10[9999] = target10
    write_case(out_dir, "10", arr10, target10)


if __name__ == "__main__":
    main()
