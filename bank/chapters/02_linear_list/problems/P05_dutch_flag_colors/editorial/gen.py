import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n" + " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260205)

    # 01: basic sample
    write_case(out_dir, "01", [2, 0, 2, 1, 1, 0])

    # 02: single element
    write_case(out_dir, "02", [1])

    # 03: all identical color
    write_case(out_dir, "03", [2] * 12)

    # 04: only 0 and 2 (no 1)
    write_case(out_dir, "04", [2, 0, 2, 0, 0, 2, 2, 0, 2, 0])

    # 05: already sorted
    write_case(out_dir, "05", [0] * 6 + [1] * 5 + [2] * 6)

    # 06: completely reversed
    write_case(out_dir, "06", [2] * 7 + [1] * 6 + [0] * 7)

    # 07: repeating pattern 2, 1, 0
    write_case(out_dir, "07", [2, 1, 0] * 100)

    # 08: medium random
    write_case(out_dir, "08", [rng.randint(0, 2) for _ in range(2000)])

    # 09: heavily skewed (mostly 1, few 0 and 2)
    arr09 = [1] * 50000
    for idx in rng.sample(range(50000), 1000):
        arr09[idx] = 0 if idx % 2 == 0 else 2
    write_case(out_dir, "09", arr09)

    # 10: large scale random (n = 100000, ~200 KB)
    write_case(out_dir, "10", [rng.randint(0, 2) for _ in range(100000)])


if __name__ == "__main__":
    main()
