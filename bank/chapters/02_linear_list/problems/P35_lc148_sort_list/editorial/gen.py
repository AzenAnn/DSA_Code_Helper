#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, arr: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(20240235)
    write_case(1, [4, 2, 1, 3])
    write_case(2, [])
    write_case(3, [-1, 5, 3, 4, 0])
    write_case(4, [42])
    write_case(5, [100000] * 500)
    write_case(6, list(range(-1000, 1000)))
    write_case(7, list(range(5000, 0, -1)))
    write_case(8, [rng.randint(-100000, 100000) for _ in range(15000)])
    write_case(9, [rng.randint(-20, 20) for _ in range(22000)])
    write_case(10, [rng.randint(-99999, 99999) for _ in range(25000)])


if __name__ == "__main__":
    main()
