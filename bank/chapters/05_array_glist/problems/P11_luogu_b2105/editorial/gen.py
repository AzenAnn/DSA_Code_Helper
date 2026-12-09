import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[list[int]], b: list[list[int]]) -> None:
    n = len(a)
    m = len(a[0])
    k = len(b[0])
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m} {k}\n")
        for row in a:
            f.write(" ".join(map(str, row)) + "\n")
        for row in b:
            f.write(" ".join(map(str, row)) + "\n")


def rand_mat(rng: random.Random, r: int, c: int, lo: int = -1000, hi: int = 1000) -> list[list[int]]:
    return [[rng.randint(lo, hi) for _ in range(c)] for _ in range(r)]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260511)

    # 01: official sample
    write_case(out_dir, "01", [[1, 1], [1, 1], [1, 1]], [[1, 1, 1], [1, 1, 1]])

    # 02: small with negatives
    write_case(out_dir, "02", [[1, -2, 3], [4, 5, -6]], [[7, 8], [-9, 10], [11, -12]])

    # 03: 1x1 * 1x1
    write_case(out_dir, "03", [[-25]], [[40]])

    # 04: 1x10 * 10x1 -> scalar
    write_case(out_dir, "04", [[i for i in range(1, 11)]], [[11 - i] for i in range(1, 11)])

    # 05: 10x1 * 1x10 -> 10x10 rank-1
    write_case(out_dir, "05", [[i - 5] for i in range(10)], [[j - 3 for j in range(10)]])

    # 06: identity * random 10x10
    eye = [[1 if i == j else 0 for j in range(10)] for i in range(10)]
    write_case(out_dir, "06", eye, rand_mat(rng, 10, 10, -50, 50))

    # 07: extreme +-1000 (20x100 * 100x20)
    a7 = [[1000 if (i + p) % 2 == 0 else -1000 for p in range(100)] for i in range(20)]
    b7 = [[1000 if (p + j) % 2 == 0 else -1000 for j in range(20)] for p in range(100)]
    write_case(out_dir, "07", a7, b7)

    # 08: sparse 100x100 * 100x100 (~5% non-zero)
    a8 = [[0] * 100 for _ in range(100)]
    b8 = [[0] * 100 for _ in range(100)]
    for _ in range(500):
        a8[rng.randrange(100)][rng.randrange(100)] = rng.randint(-1000, 1000)
        b8[rng.randrange(100)][rng.randrange(100)] = rng.randint(-1000, 1000)
    write_case(out_dir, "08", a8, b8)

    # 09: 80x100 * 100x60
    write_case(out_dir, "09", rand_mat(rng, 80, 100, -500, 500), rand_mat(rng, 100, 60, -500, 500))

    # 10: full scale 100x100 * 100x100
    write_case(out_dir, "10", rand_mat(rng, 100, 100, -1000, 1000), rand_mat(rng, 100, 100, -1000, 1000))


if __name__ == "__main__":
    main()
