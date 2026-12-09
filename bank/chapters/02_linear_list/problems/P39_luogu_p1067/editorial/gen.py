#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, coeffs: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    n = len(coeffs) - 1
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n}\n")
        f.write(" ".join(map(str, coeffs)) + "\n")


def main() -> None:
    rng = random.Random(20240239)
    write_case(1, [100, -1, 1, -3, 0, 10])
    write_case(2, [-50, 0, 0, 1])
    write_case(3, [0])
    write_case(4, [-1])
    write_case(5, [-1, -1])
    write_case(6, [0, 0, 1, 0, -1])
    write_case(7, [1 if i % 2 == 0 else -1 for i in range(11)])
    c8 = [0] * 31
    for idx, val in [(0, 1), (5, -1), (15, 42), (29, -1), (30, 1)]:
        c8[idx] = val
    write_case(8, c8)
    write_case(9, [rng.randint(-100, -1) for _ in range(61)])
    c10 = [rng.choice([0, 0, 1, -1, rng.randint(-100, 100)]) for _ in range(101)]
    c10[0] = 1
    c10[-1] = -1
    write_case(10, c10)


if __name__ == "__main__":
    main()
