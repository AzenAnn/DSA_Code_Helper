import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], target: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {target}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260909)

    # 01: LC704 sample 1
    write_case(out_dir, "01", [-1, 0, 3, 5, 9, 12], 9)

    # 02: LC704 sample 2 (not found)
    write_case(out_dir, "02", [-1, 0, 3, 5, 9, 12], 2)

    # 03: n=1 hit
    write_case(out_dir, "03", [5], 5)

    # 04: hit at index 0
    write_case(out_dir, "04", [-100, -50, 0, 50, 100, 200], -100)

    # 05: hit at index n-1
    write_case(out_dir, "05", [-100, -50, 0, 50, 100, 200], 200)

    # 06: target greater than max element
    write_case(out_dir, "06", [1, 3, 5, 7, 9, 11, 13], 14)

    # 07: extreme values [-10^9, 10^9]
    write_case(out_dir, "07", [-10**9, -999999999, -1, 0, 1, 999999999, 10**9], -10**9)

    # 08: medium miss (n=5000)
    arr8 = [i * 4 - 10000 for i in range(5000)]
    write_case(out_dir, "08", arr8, 1235)

    # 09: large hit (n=18000, compact range)
    arr9 = sorted(rng.sample(range(-500000, 500000), 18000))
    write_case(out_dir, "09", arr9, arr9[12345])

    # 10: large full-range hit near boundary (n=18000, <= 195KB)
    arr10 = sorted(rng.sample(range(-10**9, 10**9 + 1), 18000))
    write_case(out_dir, "10", arr10, arr10[17998])


if __name__ == "__main__":
    main()
