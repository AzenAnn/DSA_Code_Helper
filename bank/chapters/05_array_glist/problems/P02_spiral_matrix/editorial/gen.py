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

    # 01: basic 3x4
    write_mat(out_dir, "01", [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
    ])

    # 02: single row 1x9
    write_mat(out_dir, "02", [[10, -2, 33, 4, 5, 6, 7, 8, -99]])

    # 03: single col 8x1
    write_mat(out_dir, "03", [[i * 100 - 350] for i in range(8)])

    # 04: 1x1 minimum boundary
    write_mat(out_dir, "04", [[-1000000000]])

    # 05: 5x5 odd square (center single cell)
    write_mat(out_dir, "05", [[i * 5 + j + 1 for j in range(5)] for i in range(5)])

    # 06: wide odd-row rectangle 3x50
    write_mat(out_dir, "06", [[i * 50 + j + 1 for j in range(50)] for i in range(3)])

    # 07: tall odd-col rectangle 50x3
    write_mat(out_dir, "07", [[i * 3 + j + 1 for j in range(3)] for i in range(50)])

    # 08: even square 100x100 with negatives
    write_mat(out_dir, "08", [[rng.randint(-9999, 9999) for _ in range(100)] for _ in range(100)])

    # 09: large full-range non-square 130x150 (~205KB)
    write_mat(out_dir, "09", [[rng.randint(-10**9, 10**9) for _ in range(150)] for _ in range(130)])

    # 10: large 300x300 spiral traversal performance test (~180KB)
    write_mat(out_dir, "10", [[rng.randint(0, 9) for _ in range(300)] for _ in range(300)])


if __name__ == "__main__":
    main()
