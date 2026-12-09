#!/usr/bin/env python3
import os

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def main() -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    nums = [100, -7, 0, 6, -1, 343, 16806, -117649, 10000000, -10000000]
    for i, val in enumerate(nums, 1):
        with open(os.path.join(CASES_DIR, f"{i:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(f"{val}\n")


if __name__ == "__main__":
    main()
