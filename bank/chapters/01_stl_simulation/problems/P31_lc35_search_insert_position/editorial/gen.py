import os
import random
import sys


def write_case(out_dir: str, cid: str, target: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {target}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260131)

    # 01
    write_case(out_dir, "01", 5, [1, 3, 5, 6])

    # 02
    write_case(out_dir, "02", 2, [1, 3, 5, 6])

    # 03
    write_case(out_dir, "03", 7, [1, 3, 5, 6])

    # 04: insert at front 0
    write_case(out_dir, "04", -10, [-5, -2, 0, 3, 8])

    # 05: n=1 exact hit
    write_case(out_dir, "05", 0, [0])

    # 06: n=1 insert before
    write_case(out_dir, "06", -10000, [10000])

    # 07: hit index 0 with negatives
    c07 = sorted(rng.sample(range(-1000, 1001), 200))
    write_case(out_dir, "07", c07[0], c07)

    # 08: n=10000 hit last element
    c08 = list(range(-5000, 5000))
    write_case(out_dir, "08", 4999, c08)

    # 09: n=10000 insert into gap (all even numbers from -10000 to 9998)
    c09 = list(range(-10000, 10000, 2))
    write_case(out_dir, "09", 3333, c09)

    # 10: n=10000 insert at very end (index 10000)
    c10 = sorted(rng.sample(range(-10000, 10000), 10000))
    write_case(out_dir, "10", 10000, c10)


if __name__ == "__main__":
    main()
