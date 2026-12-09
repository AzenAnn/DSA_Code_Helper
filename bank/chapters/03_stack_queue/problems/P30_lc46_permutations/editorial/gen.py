import os
import sys


def write_case(out_dir: str, cid: str, nums: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(nums)}\n")
        f.write(" ".join(map(str, nums)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    cases = [
        [1, 2, 3],
        [0],
        [1, 0],
        [1, -1, 0],
        [10, -5, 3, -2],
        [5, 4, 3, 2, 1],
        [-10, -3, 0, 7, 15],
        [9, -4, 2, 0, -8, 6],
        [-100, 100, -50, 50, 0, 1],
        [7, -3, 12, 0, -9, 4, -1],
    ]
    for idx, arr in enumerate(cases, start=1):
        write_case(out_dir, f"{idx:02d}", arr)


if __name__ == "__main__":
    main()
