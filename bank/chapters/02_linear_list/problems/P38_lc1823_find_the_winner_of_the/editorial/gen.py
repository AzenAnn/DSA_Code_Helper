#!/usr/bin/env python3
import os

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, n: int, k: int) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {k}\n")


def main() -> None:
    cases = [
        (5, 2),
        (6, 5),
        (1, 1),
        (100, 1),
        (7, 20),
        (50, 50),
        (500, 3),
        (500, 499),
        (1500, 997),
        (2000, 2000),
    ]
    for i, (n, k) in enumerate(cases, 1):
        write_case(i, n, k)


if __name__ == "__main__":
    main()
