#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, arr: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    rng = random.Random(20240234)
    write_case(1, [4, 2, 1, 3])
    write_case(2, [-1, 5, 3, 4, 0])
    write_case(3, [5000, -5000])
    write_case(4, list(range(-20, 21)))
    write_case(5, [-5000] * 100)
    write_case(6, [rng.choice([-5000, -10, 0, 7, 7, 42, 5000]) for _ in range(300)])
    write_case(7, [(-1) ** i * (i * 3) for i in range(800)])
    write_case(8, [rng.randint(-5000, 5000) for _ in range(2500)])
    arr9 = list(range(-2500, 2500))
    for _ in range(80):
        i = rng.randint(0, len(arr9) - 1)
        j = rng.randint(0, len(arr9) - 1)
        arr9[i], arr9[j] = arr9[j], arr9[i]
    write_case(9, arr9)
    write_case(10, list(range(2500, -2500, -1)))


if __name__ == "__main__":
    main()
