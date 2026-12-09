#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, k: int, arr: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(20240236)
    write_case(1, 2, [1, 2, 3, 4, 5])
    write_case(2, 3, [1, 2, 3, 4, 5])
    write_case(3, 1, [10, 20, 30, 40, 50, 60])
    write_case(4, 12, list(range(1, 13)))
    write_case(5, 1, [99999])
    write_case(6, 10, [rng.randint(0, 1000) for _ in range(100)])
    write_case(7, 37, [rng.randint(0, 100000) for _ in range(1000)])
    write_case(8, 3, [rng.randint(0, 99999) for _ in range(20000)])
    write_case(9, 1000, [rng.randint(0, 99999) for _ in range(25000)])
    write_case(10, 17, [rng.randint(0, 99999) for _ in range(30000)])


if __name__ == "__main__":
    main()
