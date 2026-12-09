import os
import random
import sys


def write_mat(out_dir: str, cid: str, mat: list[list[int]]) -> None:
    m, n = len(mat), len(mat[0])
    lines = [f"{m} {n}"]
    for row in mat:
        lines.append(" ".join(map(str, row)))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260502)

    # Case 01: basic 3x4
    write_mat(out_dir, "01", [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
    ])

    # Case 02: single row 1x9
    write_mat(out_dir, "02", [[10, -2, 33, 4, 5, 6, 7, 8, -99]])

    # Case 03: single col 8x1
    write_mat(out_dir, "03", [[i * 100 - 350] for i in range(8)])

    # Case 04: 5x5 odd square (center single cell)
    write_mat(out_dir, "04", [
        [i * 5 + j + 1 for j in range(5)]
        for i in range(5)
    ])

    # Case 05: 500x500 large matrix
    m5, n5 = 500, 500
    mat5 = [[rng.randint(-10**9, 10**9) for _ in range(n5)] for _ in range(m5)]
    write_mat(out_dir, "05", mat5)


if __name__ == "__main__":
    main()
