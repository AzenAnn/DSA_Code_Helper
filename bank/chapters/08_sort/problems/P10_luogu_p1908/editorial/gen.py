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
    rng = random.Random(20260810)

    # 01: official sample
    write_case(out_dir, "01", [5, 4, 2, 6, 3, 1])

    # 02: strictly increasing (0 inversions)
    write_case(out_dir, "02", [1, 2, 5, 10, 100, 1000, 10**9])

    # 03: all equal elements (0 inversions; catches wrong < vs <=)
    write_case(out_dir, "03", [777777777] * 50)

    # 04: strictly decreasing small (n=20 -> 190)
    write_case(out_dir, "04", list(range(20, 0, -1)))

    # 05: medium with heavy duplicates (n=500)
    write_case(out_dir, "05", [rng.randint(1, 25) for _ in range(500)])

    # 06: sawtooth blocks (n=2000)
    arr6 = []
    for blk in range(100):
        base = (100 - blk) * 20
        arr6.extend(range(base + 1, base + 21))
    write_case(out_dir, "06", arr6)

    # 07: full range 1..10^9 random (n=10000)
    write_case(out_dir, "07", [rng.randint(1, 10**9) for _ in range(10000)])

    # 08: large full range random (n=18000, ~185KB)
    write_case(out_dir, "08", [rng.randint(1, 10**9) for _ in range(18000)])

    # 09: large strictly decreasing (n=25000, ~160KB, ans ~ 3.12e8)
    write_case(out_dir, "09", list(range(25000, 0, -1)))

    # 10: int32 overflow killer! n=75000 values in 1..9 descending (~150KB, ans ~ 2.50e9 > 2^31-1)
    arr10 = []
    for val in range(9, 0, -1):
        cnt = 8334 if val <= 3 else 8333
        arr10.extend([val] * cnt)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
