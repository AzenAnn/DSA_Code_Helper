import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write((" ".join(map(str, arr)) if arr else "") + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260811)

    # 01: official sample
    write_case(out_dir, "01", [9, 7, 5, 4, 6])

    # 02: empty array n=0
    write_case(out_dir, "02", [])

    # 03: n=1 boundary
    write_case(out_dir, "03", [-42])

    # 04: negatives, zero, and 10^9 extremes
    write_case(out_dir, "04", [10**9, 0, -10**9, 500, -500, 0, -10**9, 10**9])

    # 05: all equal
    write_case(out_dir, "05", [0] * 100)

    # 06: strictly decreasing negative values (n=100)
    write_case(out_dir, "06", list(range(-1, -101, -1)))

    # 07: oscillating duplicates (n=3000)
    write_case(out_dir, "07", [rng.randint(-50, 50) for _ in range(3000)])

    # 08: large full-range random (n=16000, ~175KB)
    write_case(out_dir, "08", [rng.randint(-10**9, 10**9) for _ in range(16000)])

    # 09: large mountain shape (up then down, n=24000, ~140KB)
    arr9 = list(range(1, 12001)) + list(range(12000, 0, -1))
    write_case(out_dir, "09", arr9)

    # 10: n=50000 high-inversion stress with compact values (<= 160KB, ans ~ 1.18e9)
    arr10 = []
    for v in range(99, 0, -1):
        arr10.extend([v] * 505)
    arr10.extend([0] * (50000 - len(arr10)))
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
