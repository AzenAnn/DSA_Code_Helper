import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260124)

    # 01: basic
    write_case(out_dir, "01", [4, 2, 4, 5, 1, 9, 3, 2])

    # 02: N=1 & extreme
    write_case(out_dir, "02", [1000000000])

    # 03: already sorted + slight swaps
    c03 = list(range(1, 201))
    c03[10], c03[190] = c03[190], c03[10]
    write_case(out_dir, "03", c03)

    # 04: strictly descending
    write_case(out_dir, "04", list(range(2000, 0, -1)))

    # 05: all equal (anti-naive-quicksort)
    write_case(out_dir, "05", [7777777] * 5000)

    # 06: few unique values, high duplication
    vals = [1, 1000000000, 500000000, 42, 999999999]
    write_case(out_dir, "06", [rng.choice(vals) for _ in range(8000)])

    # 07: organ-pipe / sawtooth
    half = 5000
    c07 = list(range(1, half + 1)) + list(range(half, 0, -1))
    write_case(out_dir, "07", c07)

    # 08: large descending with large values (15000 * ~10B <= 155KB)
    write_case(out_dir, "08", [1000000000 - i * 137 for i in range(15000)])

    # 09: large mixed duplicates & extremes (<= 175KB)
    c09 = []
    for i in range(17000):
        r = i % 5
        if r == 0:
            c09.append(1)
        elif r == 1:
            c09.append(1000000000)
        elif r == 2:
            c09.append(rng.randint(1, 100))
        else:
            c09.append(rng.randint(1, 1000000000))
    rng.shuffle(c09)
    write_case(out_dir, "09", c09)

    # 10: large random (18000 * ~10B <= 185KB)
    write_case(out_dir, "10", [rng.randint(1, 1000000000) for _ in range(18000)])


if __name__ == "__main__":
    main()
