import os
import random
import sys


def write_case(out_dir: str, cid: str, mat: list[list[int]]) -> None:
    n = len(mat)
    m = len(mat[0])
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m}\n")
        for row in mat:
            f.write(" ".join(map(str, row)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260504)

    # Case 01: sample (2 x 3)
    write_case(out_dir, "01", [
        [1, 2, 3],
        [4, 5, 6],
    ])

    # Case 02: 3 x 3 square matrix
    write_case(out_dir, "02", [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
    ])

    # Case 03: 1 x 1 single element
    write_case(out_dir, "03", [[-42]])

    # Case 04: 1 x 10 single row -> 10 x 1
    write_case(out_dir, "04", [[i * 3 - 10 for i in range(10)]])

    # Case 05: 10 x 1 single column -> 1 x 10
    write_case(out_dir, "05", [[i * 5 - 20] for i in range(10)])

    # Case 06: extreme values [-1e9, 1e9] (25 x 35)
    mat6 = [[rng.randint(-1000000000, 1000000000) for _ in range(35)] for _ in range(25)]
    write_case(out_dir, "06", mat6)

    # Case 07: odd square matrix (51 x 51)
    mat7 = [[rng.randint(-5000, 5000) for _ in range(51)] for _ in range(51)]
    write_case(out_dir, "07", mat7)

    # Case 08: wide rectangle (30 x 200)
    mat8 = [[rng.randint(-9999, 9999) for _ in range(200)] for _ in range(30)]
    write_case(out_dir, "08", mat8)

    # Case 09: tall rectangle (200 x 30)
    mat9 = [[rng.randint(-9999, 9999) for _ in range(30)] for _ in range(200)]
    write_case(out_dir, "09", mat9)

    # Case 10: full scale square stress test (200 x 200, values in [-999, 999], <= 200KB)
    mat10 = [[rng.randint(-999, 999) for _ in range(200)] for _ in range(200)]
    write_case(out_dir, "10", mat10)


if __name__ == "__main__":
    main()
