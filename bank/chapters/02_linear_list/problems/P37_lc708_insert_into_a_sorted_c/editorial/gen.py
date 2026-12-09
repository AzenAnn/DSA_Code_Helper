#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, insert_val: int, arr: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {insert_val}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def rotate(sorted_arr: list, shift: int) -> list:
    if not sorted_arr:
        return []
    shift %= len(sorted_arr)
    return sorted_arr[shift:] + sorted_arr[:shift]


def main() -> None:
    rng = random.Random(20240237)
    write_case(1, 2, [3, 4, 1])
    write_case(2, 1, [])
    write_case(3, 0, [1])
    write_case(4, 0, [3, 3, 3, 3, 3])
    write_case(5, 100, rotate([-5, 0, 2, 2, 9, 15], 3))
    write_case(6, -100, rotate([-5, 0, 2, 2, 9, 15], 4))
    write_case(7, 3, [1, 3, 3, 5, 5, 8])  # drop is between tail(8) and head(1)
    a8 = sorted(rng.randint(-50000, 50000) for _ in range(5000))
    write_case(8, 1234, rotate(a8, 2345))
    a9 = sorted(rng.randint(-100000, 100000) for _ in range(18000))
    write_case(9, -1000000, rotate(a9, 11111))
    a10 = sorted(rng.randint(-99999, 99999) for _ in range(25000))
    write_case(10, 54321, rotate(a10, 19999))


if __name__ == "__main__":
    main()
