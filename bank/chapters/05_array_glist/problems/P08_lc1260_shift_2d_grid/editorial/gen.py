import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, n: int, k: int, grid: list[list[int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {n} {k}\n")
        for row in grid:
            f.write(" ".join(map(str, row)) + "\n")


def rand_grid(rng: random.Random, m: int, n: int) -> list[list[int]]:
    return [[rng.randint(-1000, 1000) for _ in range(n)] for _ in range(m)]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260508)

    # 01: sample 1
    write_case(out_dir, "01", 3, 3, 1, [[1, 2, 3], [4, 5, 6], [7, 8, 9]])

    # 02: sample 2
    write_case(
        out_dir,
        "02",
        4,
        4,
        4,
        [[3, 8, 1, 9], [19, 7, 2, 5], [4, 6, 11, 10], [12, 0, 21, 13]],
    )

    # 03: k = 0
    write_case(out_dir, "03", 3, 4, 0, rand_grid(rng, 3, 4))

    # 04: k = m * n (full cycle)
    write_case(out_dir, "04", 4, 5, 20, rand_grid(rng, 4, 5))

    # 05: 1x1 with k = 10^9
    write_case(out_dir, "05", 1, 1, 1000000000, [[777]])

    # 06: 1x15 row vector
    write_case(out_dir, "06", 1, 15, 37, [[i for i in range(1, 16)]])

    # 07: 15x1 col vector with negatives
    write_case(out_dir, "07", 15, 1, 100, [[i * -10] for i in range(1, 16)])

    # 08: 30x40 with huge k
    write_case(out_dir, "08", 30, 40, 999999997, rand_grid(rng, 30, 40))

    # 09: 100x100 with k = 10^9
    write_case(out_dir, "09", 100, 100, 1000000000, rand_grid(rng, 100, 100))

    # 10: 100x100 with k = 9999 (shift by -1)
    write_case(out_dir, "10", 100, 100, 9999, rand_grid(rng, 100, 100))


if __name__ == "__main__":
    main()
