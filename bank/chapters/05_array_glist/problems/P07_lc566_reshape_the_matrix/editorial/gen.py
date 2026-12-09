import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, n: int, r: int, c: int, mat: list[list[int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {n} {r} {c}\n")
        for row in mat:
            f.write(" ".join(map(str, row)) + "\n")


def rand_mat(rng: random.Random, m: int, n: int, lo: int = -1000, hi: int = 1000) -> list[list[int]]:
    return [[rng.randint(lo, hi) for _ in range(n)] for _ in range(m)]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260507)

    # 01: sample 1
    write_case(out_dir, "01", 2, 2, 1, 4, [[1, 2], [3, 4]])

    # 02: sample 2 (invalid)
    write_case(out_dir, "02", 2, 2, 2, 4, [[1, 2], [3, 4]])

    # 03: 1x1
    write_case(out_dir, "03", 1, 1, 1, 1, [[-42]])

    # 04: 1x6 -> 6x1
    write_case(out_dir, "04", 1, 6, 6, 1, [[10, 20, 30, 40, 50, 60]])

    # 05: 12x1 -> 3x4
    write_case(out_dir, "05", 12, 1, 3, 4, [[i] for i in range(1, 13)])

    # 06: 4x5 -> 4x5 with negatives and zeros
    write_case(out_dir, "06", 4, 5, 4, 5, rand_mat(rng, 4, 5, -1000, 1000))

    # 07: 10x10 -> 9x11 invalid
    write_case(out_dir, "07", 10, 10, 9, 11, rand_mat(rng, 10, 10))

    # 08: 30x40 -> 24x50
    write_case(out_dir, "08", 30, 40, 24, 50, rand_mat(rng, 30, 40))

    # 09: 100x100 -> 99x101 invalid
    write_case(out_dir, "09", 100, 100, 99, 101, rand_mat(rng, 100, 100))

    # 10: 100x100 -> 50x200 full scale valid
    write_case(out_dir, "10", 100, 100, 50, 200, rand_mat(rng, 100, 100))


if __name__ == "__main__":
    main()
