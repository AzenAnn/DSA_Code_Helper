import os
import random
import sys


def write_case(out_dir: str, cid: str, n: int, k: int, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260801)

    # 01: basic with duplicates
    write_case(out_dir, "01", 9, 4, [3, 2, 3, 1, 2, 4, 5, 5, 6])

    # 02: negatives & extremes
    arr2 = [-1000000000, 1000000000, 0, -5, 7, -5, 42, -999999999]
    write_case(out_dir, "02", len(arr2), len(arr2) - 1, arr2)

    # 03: n=1 single element boundary
    write_case(out_dir, "03", 1, 1, [-1000000000])

    # 04: strictly ascending (anti naive first-pivot quickselect)
    arr4 = list(range(-10000, 10000))
    write_case(out_dir, "04", len(arr4), 10000, arr4)

    # 05: sorted with heavy duplicates
    arr5 = [i // 400 - 25 for i in range(20000)]
    write_case(out_dir, "05", len(arr5), 12345, arr5)

    # 06: organ-pipe array (ascending then descending), median query
    arr6 = list(range(1, 15001)) + list(range(15000, 0, -1))
    write_case(out_dir, "06", len(arr6), 15000, arr6)

    # 07: only two distinct values (n=50000, kills 2-way partition)
    arr7 = [rng.choice([0, 1]) for _ in range(50000)]
    write_case(out_dir, "07", len(arr7), 25000, arr7)

    # 08: all identical values (n=100000, ~200KB, ultimate 3-way partition test)
    write_case(out_dir, "08", 100000, 50000, [7] * 100000)

    # 09: large full-range random (n=21000, ~220KB)
    arr9 = [rng.randint(-10**9, 10**9) for _ in range(21000)]
    write_case(out_dir, "09", 21000, 7891, arr9)

    # 10: large scale O(n) stress test (n=55000, compact <= 220KB)
    arr10 = [rng.randint(-99, 99) for _ in range(55000)]
    write_case(out_dir, "10", 55000, 27182, arr10)


if __name__ == "__main__":
    main()
