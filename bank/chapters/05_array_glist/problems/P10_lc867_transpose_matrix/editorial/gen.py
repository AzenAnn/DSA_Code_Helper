import os
import random
import sys


def write_case(out_dir: str, cid: str, mat: list[list[int]]) -> None:
    m = len(mat)
    n = len(mat[0])
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {n}\n")
        for row in mat:
            f.write(" ".join(map(str, row)) + "\n")


def rand_mat(rng: random.Random, m: int, n: int, lo: int = -999, hi: int = 999) -> list[list[int]]:
    return [[rng.randint(lo, hi) for _ in range(n)] for _ in range(m)]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260510)

    # 01: sample 1
    write_case(out_dir, "01", [[1, 2, 3], [4, 5, 6], [7, 8, 9]])

    # 02: sample 2
    write_case(out_dir, "02", [[1, 2, 3], [4, 5, 6]])

    # 03: 1x1 extreme
    write_case(out_dir, "03", [[-1000000000]])

    # 04: 1x1000
    write_case(out_dir, "04", [[rng.randint(-1000, 1000) for _ in range(1000)]])

    # 05: 1000x1
    write_case(out_dir, "05", [[rng.randint(-1000, 1000)] for _ in range(1000)])

    # 06: 5x8 with extreme values
    m6 = rand_mat(rng, 5, 8, -1000000000, 1000000000)
    m6[0][0] = 0
    m6[4][7] = 1000000000
    m6[2][3] = -1000000000
    write_case(out_dir, "06", m6)

    # 07: 50x60 sparse-like
    m7 = [[0] * 60 for _ in range(50)]
    for _ in range(200):
        m7[rng.randrange(50)][rng.randrange(60)] = rng.randint(-500, 500)
    write_case(out_dir, "07", m7)

    # 08: 1000x20 (20000 elements)
    write_case(out_dir, "08", rand_mat(rng, 1000, 20))

    # 09: 20x1000 (20000 elements)
    write_case(out_dir, "09", rand_mat(rng, 20, 1000))

    # 10: 150x150 (22500 elements)
    write_case(out_dir, "10", rand_mat(rng, 150, 150))


if __name__ == "__main__":
    main()
