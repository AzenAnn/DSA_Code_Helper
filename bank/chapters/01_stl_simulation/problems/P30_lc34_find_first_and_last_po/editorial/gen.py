import os
import random
import sys


def write_case(out_dir: str, cid: str, target: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {target}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260130)

    # 01
    write_case(out_dir, "01", 8, [5, 7, 7, 8, 8, 10])

    # 02
    write_case(out_dir, "02", 6, [5, 7, 7, 8, 8, 10])

    # 03: empty array
    write_case(out_dir, "03", 0, [])

    # 04: n=1 hit
    write_case(out_dir, "04", -100, [-100])

    # 05: single occurrence in middle
    write_case(out_dir, "05", 50, [-10, 0, 20, 50, 70, 90, 100])

    # 06: prefix block with negatives
    write_case(out_dir, "06", -1000000000, [-1000000000] * 5 + [-500, 0, 500, 1000])

    # 07: suffix block with 1e9
    write_case(out_dir, "07", 1000000000, [-999, 0, 42, 999999999] + [1000000000] * 7)

    # 08: all equal to target, n=15000
    write_case(out_dir, "08", 777, [777] * 15000)

    # 09: large array with long target run in middle, n=18000 (<= 175KB)
    c09 = sorted(rng.randint(-500000, 500000) for _ in range(15000))
    c09.extend([12345] * 3000)
    c09.sort()
    write_case(out_dir, "09", 12345, c09)

    # 10: large array, target falls in tiny gap (miss), n=20000
    c10 = [i * 2 - 20000 for i in range(20000)]
    write_case(out_dir, "10", 12345, c10)


if __name__ == "__main__":
    main()
