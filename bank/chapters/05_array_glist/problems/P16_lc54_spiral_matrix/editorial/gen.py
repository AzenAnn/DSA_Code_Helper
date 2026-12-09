import os
import random
import sys


def fmt_mat(m: int, n: int, mat) -> str:
    lines = [f"{m} {n}"]
    for row in mat:
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines) + "\n"


def rand_mat(rng: random.Random, m: int, n: int, lo: int = -10000, hi: int = 10000):
    return [[rng.randint(lo, hi) for _ in range(n)] for _ in range(m)]


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260516)

    cases = [
        ("01", fmt_mat(3, 3, [[1, 2, 3], [4, 5, 6], [7, 8, 9]])),
        ("02", fmt_mat(3, 4, [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])),
        ("03", fmt_mat(1, 1, [[-42]])),
        ("04", fmt_mat(1, 15, [list(range(1, 16))])),
        ("05", fmt_mat(15, 1, [[i] for i in range(1, 16)])),
        ("06", fmt_mat(2, 10, rand_mat(rng, 2, 10, -100, 100))),
        ("07", fmt_mat(10, 2, rand_mat(rng, 10, 2, -100, 100))),
        ("08", fmt_mat(20, 20, rand_mat(rng, 20, 20, -1000, 1000))),
        ("09", fmt_mat(60, 100, rand_mat(rng, 60, 100))),
        ("10", fmt_mat(100, 100, rand_mat(rng, 100, 100))),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
