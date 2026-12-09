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
    rng = random.Random(20260209)

    # 01: basic sample
    write_case(out_dir, "01", [1, 1, 2, 3, 3])

    # 02: empty list
    write_case(out_dir, "02", [])

    # 03: single node
    write_case(out_dir, "03", [99])

    # 04: all identical
    write_case(out_dir, "04", [7] * 10)

    # 05: strictly increasing (no duplicates)
    write_case(out_dir, "05", [1, 2, 3, 5, 8, 13, 21, 34, 55, 89])

    # 06: head and tail consecutive duplicates
    write_case(out_dir, "06", [1, 1, 1, 2, 3, 4, 5, 9, 9, 9, 9])

    # 07: negatives and 32-bit extremes
    write_case(
        out_dir,
        "07",
        [-1000000000, -1000000000, -5, -5, -5, 0, 0, 42, 1000000000, 1000000000],
    )

    # 08: every value appears exactly twice (n = 2000)
    arr08 = []
    for v in range(-500, 500):
        arr08.append(v)
        arr08.append(v)
    write_case(out_dir, "08", arr08)

    # 09: high redundancy large scale (n = 50000, values in [0, 49], ~150 KB)
    arr09 = sorted(rng.randint(0, 49) for _ in range(50000))
    write_case(out_dir, "09", arr09)

    # 10: low redundancy large scale (n = 35000, values in [0, 30000], ~200 KB)
    arr10 = sorted(rng.randint(0, 30000) for _ in range(35000))
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
