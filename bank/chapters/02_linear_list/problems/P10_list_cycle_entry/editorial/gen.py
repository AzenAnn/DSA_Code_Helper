import os
import random
import sys


def write_case(out_dir: str, cid: str, pos: int, arr: list[int]) -> None:
    content = f"{len(arr)} {pos}\n"
    if arr:
        content += " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260210)

    # 01: basic cycle
    write_case(out_dir, "01", 1, [3, 2, 0, -4])

    # 02: basic acyclic
    write_case(out_dir, "02", -1, [1, 2, 3])

    # 03: empty list
    write_case(out_dir, "03", -1, [])

    # 04: single node acyclic
    write_case(out_dir, "04", -1, [10])

    # 05: single node self-loop
    write_case(out_dir, "05", 0, [10])

    # 06: full list cycle (head is entry)
    write_case(out_dir, "06", 0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])

    # 07: tail self-loop (cycle length = 1)
    write_case(out_dir, "07", 9, [10, 20, 30, 40, 50, 60, 70, 80, 90, 100])

    # 08: all identical node values (must compare pointers, not values)
    write_case(out_dir, "08", 7, [5] * 20)

    # 09: long stem + tiny cycle (tests multi-lap fast pointer traversal)
    arr09 = [rng.randint(-999, 999) for _ in range(30000)]
    write_case(out_dir, "09", 29990, arr09)

    # 10: large scale cycle (n = 45000, pos = 12345, ~180 KB)
    arr10 = [rng.randint(0, 999) for _ in range(45000)]
    write_case(out_dir, "10", 12345, arr10)


if __name__ == "__main__":
    main()
