import os
import random
import sys


def write_case(out_dir: str, cid: str, left: int, right: int, arr: list[int]) -> None:
    content = f"{len(arr)} {left} {right}\n"
    if arr:
        content += " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260211)

    # 01: basic middle interval
    write_case(out_dir, "01", 2, 4, [1, 2, 3, 4, 5])

    # 02: single node
    write_case(out_dir, "02", 1, 1, [5])

    # 03: empty list
    write_case(out_dir, "03", 0, 0, [])

    # 04: left == right (no-op)
    write_case(out_dir, "04", 3, 3, [10, 20, 30, 40, 50, 60])

    # 05: reverse starting from head (left == 1)
    write_case(out_dir, "05", 1, 4, [1, 2, 3, 4, 5, 6, 7])

    # 06: reverse up to tail (right == n)
    write_case(out_dir, "06", 4, 7, [1, 2, 3, 4, 5, 6, 7])

    # 07: reverse entire list (left == 1, right == n)
    write_case(out_dir, "07", 1, 10, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])

    # 08: reverse adjacent pair with negatives and 32-bit extremes
    write_case(
        out_dir,
        "08",
        5,
        6,
        [-1000000000, -5, 0, 7, 1000000000, -999999999, 42, 8, 9, 10],
    )

    # 09: large head interval (n = 30000, left = 1, right = 20000)
    arr09 = [rng.randint(-999, 999) for _ in range(30000)]
    write_case(out_dir, "09", 1, 20000, arr09)

    # 10: large middle interval (n = 45000, left = 10000, right = 35000, ~180 KB)
    arr10 = [rng.randint(0, 999) for _ in range(45000)]
    write_case(out_dir, "10", 10000, 35000, arr10)


if __name__ == "__main__":
    main()
