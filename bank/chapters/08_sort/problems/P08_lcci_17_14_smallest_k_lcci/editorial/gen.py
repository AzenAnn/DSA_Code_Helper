import os
import random
import sys


def fmt(k: int, arr: list[int]) -> str:
    return f"{len(arr)} {k}\n" + " ".join(map(str, arr)) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260808)

    # 01: sample
    c1 = (4, [1, 3, 5, 7, 2, 4, 6, 8])
    # 02: k=0
    c2 = (0, [9, 2, 7, 1, 5, -3, 0])
    # 03: k=n
    c3 = (10, [10, -2, 5, 3, 0, 8, -9, 4, 1, 7])
    # 04: negatives, zeros, duplicates across cutoff
    c4 = (15, [-5, -5, -1, 0, 0, 0, 2, 2, 2, 2, 2, 3, 4, -10, 7, 2, 0, -5, 100, -100])
    # 05: all equal (anti naive quickselect)
    c5 = (5000, [42] * 5000)
    # 06: strictly descending (anti fixed pivot)
    c6 = (4000, list(range(8000, 0, -1)))
    # 07: extreme values -1e9..1e9
    c7 = (50, [rng.choice([-1_000_000_000, 1_000_000_000, 0, -999_999_999, 999_999_999, rng.randint(-1_000_000_000, 1_000_000_000)]) for _ in range(200)])
    # 08: large n=20000, small k=10
    c8 = (10, [rng.randint(-999_999, 999_999) for _ in range(20000)])
    # 09: large n=18000, k=9000 with heavy duplicates
    c9 = (9000, [rng.randint(-5000, 5000) for _ in range(18000)])
    # 10: large n=15000, k=7500 full value range
    c10 = (7500, [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(15000)])

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (k, arr) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(k, arr))


if __name__ == "__main__":
    main()
