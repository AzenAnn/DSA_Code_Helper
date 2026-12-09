import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[list[int]]) -> None:
    n = len(a)
    m = len(a[0])
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m}\n")
        for row in a:
            f.write(" ".join(map(str, row)) + "\n")


def rand_mat(rng: random.Random, n: int, m: int, lo: int = -10000, hi: int = 10000) -> list[list[int]]:
    return [[rng.randint(lo, hi) for _ in range(m)] for _ in range(n)]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260509)

    # 01: sample
    write_case(out_dir, "01", [[1, 2, 3], [4, 5, 6], [7, 8, 9]])

    # 02: 2x4 non-square
    write_case(out_dir, "02", [[1, 2, 3, 4], [5, 6, 7, 8]])

    # 03: 1x1
    write_case(out_dir, "03", [[99]])

    # 04: 1x10 -> 10x1
    write_case(out_dir, "04", [[i for i in range(1, 11)]])

    # 05: 10x1 -> 1x10
    write_case(out_dir, "05", [[i] for i in range(1, 11)])

    # 06: extreme values
    write_case(
        out_dir,
        "06",
        [
            [-1000000000, 0, 1000000000],
            [123456789, -987654321, 42],
        ],
    )

    # 07: symmetric 20x20
    sym = [[0] * 20 for _ in range(20)]
    for i in range(20):
        for j in range(i, 20):
            v = rng.randint(-500, 500)
            sym[i][j] = sym[j][i] = v
    write_case(out_dir, "07", sym)

    # 08: 100x20
    write_case(out_dir, "08", rand_mat(rng, 100, 20))

    # 09: 20x100
    write_case(out_dir, "09", rand_mat(rng, 20, 100))

    # 10: 100x100
    write_case(out_dir, "10", rand_mat(rng, 100, 100))


if __name__ == "__main__":
    main()
