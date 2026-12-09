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
    rng = random.Random(20260133)

    # 01
    write_case(out_dir, "01", [4000, 3000, 1000, 2000])

    # 02: n=3
    write_case(out_dir, "02", [1000, 2000, 3000])

    # 03: repeating decimal
    write_case(out_dir, "03", [6000, 5000, 4000, 3000, 2000, 1000, 2500])

    # 04: extremes 1000 and 1000000
    write_case(out_dir, "04", [1000, 1000000, 500001, 500002, 500003])

    # 05: near 10^6 high sum
    c05 = [1000000 - i * 7 for i in range(90)]
    rng.shuffle(c05)
    write_case(out_dir, "05", c05)

    # 06: strictly ascending
    write_case(out_dir, "06", [1000 + i * 1000 for i in range(25)])

    # 07: strictly descending
    write_case(out_dir, "07", [100000 - i * 333 for i in range(30)])

    # 08: n=50 random distinct
    write_case(out_dir, "08", rng.sample(range(1000, 1000001), 50))

    # 09: n=89 odd count (n-2=87)
    write_case(out_dir, "09", rng.sample(range(1000, 1000001), 89))

    # 10: n=100 max constraint
    write_case(out_dir, "10", rng.sample(range(1000, 1000001), 100))


if __name__ == "__main__":
    main()
