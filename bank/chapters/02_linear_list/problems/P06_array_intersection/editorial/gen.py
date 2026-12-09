import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    lines = [f"{len(a)} {len(b)}"]
    lines.append(" ".join(str(x) for x in a))
    lines.append(" ".join(str(x) for x in b))
    content = "\n".join(lines) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260206)

    # 01: basic sample with duplicates
    write_case(out_dir, "01", [1, 2, 2, 1], [2, 2])

    # 02: unsorted multi-element intersection
    write_case(out_dir, "02", [4, 9, 5], [9, 4, 9, 8, 4])

    # 03: disjoint arrays -> EMPTY
    write_case(out_dir, "03", [1, 3, 5, 7, 9], [2, 4, 6, 8, 10])

    # 04: one empty array -> EMPTY
    write_case(out_dir, "04", [], [10, 20, 30, 40, 50])

    # 05: both empty -> EMPTY
    write_case(out_dir, "05", [], [])

    # 06: negatives and 32-bit extremes
    write_case(
        out_dir,
        "06",
        [-1000000000, 0, 1000000000, -42, 7, -1000000000, 999],
        [1000000000, -42, -999, 0, -42, -1000000000],
    )

    # 07: heavy duplicates
    a07 = [rng.choice([1, 2, 3, 5, 8]) for _ in range(500)]
    b07 = [rng.choice([2, 3, 4, 8, 13]) for _ in range(500)]
    write_case(out_dir, "07", a07, b07)

    # 08: identical arrays (full overlap)
    base08 = [rng.randint(-5000, 5000) for _ in range(2000)]
    b08 = list(base08)
    rng.shuffle(b08)
    write_case(out_dir, "08", base08, b08)

    # 09: extreme size imbalance (n=6, m=20000)
    a09 = [-500, 0, 42, 999, 12345, -9999]
    b09 = [rng.randint(-15000, 15000) for _ in range(20000)]
    b09[100] = 42
    b09[5000] = -9999
    b09[19999] = 0
    write_case(out_dir, "09", a09, b09)

    # 10: large scale random (n=15000, m=15000, <= 210 KB)
    a10 = [rng.randint(-10000, 10000) for _ in range(15000)]
    b10 = [rng.randint(-10000, 10000) for _ in range(15000)]
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
