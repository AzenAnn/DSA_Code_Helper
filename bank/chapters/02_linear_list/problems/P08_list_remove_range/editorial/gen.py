import os
import random
import sys


def write_case(out_dir: str, cid: str, mink: int, maxk: int, arr: list[int]) -> None:
    content = f"{len(arr)} {mink} {maxk}\n"
    if arr:
        content += " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260208)

    # 01: basic sample
    write_case(out_dir, "01", 3, 6, [1, 3, 4, 2, 6, 7, 5])

    # 02: delete all -> EMPTY
    write_case(out_dir, "02", 1, 10, [2, 5, 8, 10])

    # 03: empty input list
    write_case(out_dir, "03", 1, 5, [])

    # 04: delete consecutive head nodes
    write_case(out_dir, "04", 10, 20, [10, 15, 20, 12, 3, 25, 18, 30])

    # 05: delete consecutive tail nodes
    write_case(out_dir, "05", 50, 100, [1, 20, 49, 101, 50, 75, 100, 60])

    # 06: single value mink == maxk with duplicates (LC 203)
    write_case(out_dir, "06", 7, 7, [7, 1, 7, 7, 2, 3, 7, 4, 7, 7])

    # 07: nothing removed (mink > maxk and out of range)
    write_case(out_dir, "07", 20, 10, [5, 12, 15, 18, 25, 10, 20, 0, -5, 100])

    # 08: negatives and 32-bit extremes
    write_case(
        out_dir,
        "08",
        -1000000000,
        0,
        [-1000000000, -500, 1, 0, 1000000000, -1, 42, -999999999, 0, 7, -100, 200],
    )

    # 09: sorted list range deletion (courseware 2.2.6 classic)
    arr09 = sorted(rng.randint(-5000, 5000) for _ in range(5000))
    write_case(out_dir, "09", -1000, 2000, arr09)

    # 10: large random list (n = 40000, values in [-999, 999], <= 200 KB)
    arr10 = [rng.randint(-999, 999) for _ in range(40000)]
    write_case(out_dir, "10", -300, 300, arr10)


if __name__ == "__main__":
    main()
