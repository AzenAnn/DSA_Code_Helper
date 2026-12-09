import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n"
    if arr:
        content += " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260201)

    # 01: basic
    write_case(out_dir, "01", [1, 2, 3, 4, 5, 6, 7])

    # 02: empty list
    write_case(out_dir, "02", [])

    # 03: single node
    write_case(out_dir, "03", [42])

    # 04: 2-node boundary (classic cycle/tail-nullptr trap)
    write_case(out_dir, "04", [-100, 200])

    # 05: negatives, extremes, duplicates
    write_case(out_dir, "05", [-1000000000, 0, 7, 7, -5, 1000000000, -5, 12, 0])

    # 06: palindrome & all-equal segments
    write_case(out_dir, "06", [5, 5, 5, 1, 2, 3, 2, 1, 5, 5, 5])

    # 07: strictly ascending (n=2000)
    write_case(out_dir, "07", list(range(-1000, 1000)))

    # 08: medium random (n=10000)
    write_case(out_dir, "08", [rng.randint(-100000, 100000) for _ in range(10000)])

    # 09: large full-range random (n=20000, ~210KB)
    write_case(out_dir, "09", [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(20000)])

    # 10: very long list n=50000 (tests iterative O(1)-space vs recursion overflow, compact <= 200KB)
    write_case(out_dir, "10", [rng.randint(-99, 99) for _ in range(50000)])


if __name__ == "__main__":
    main()
