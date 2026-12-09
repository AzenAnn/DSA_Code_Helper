import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260331)

    write_case(out_dir, "01", [1, 2, 3])
    write_case(out_dir, "02", [0])
    write_case(out_dir, "03", [5, -2, 1])
    write_case(out_dir, "04", [-10, -3, 0, -1])
    write_case(out_dir, "05", [9, 7, 5, 3, 1])
    write_case(out_dir, "06", rng.sample(range(-50, 51), 7))
    write_case(out_dir, "07", [-10000, 10000, 0, -9999, 9999, 42, -42, 1, -1])
    write_case(out_dir, "08", rng.sample(range(-100, 101), 10))
    write_case(out_dir, "09", rng.sample(range(-500, 501), 11))
    write_case(out_dir, "10", rng.sample(range(-99, 100), 12))


if __name__ == "__main__":
    main()
