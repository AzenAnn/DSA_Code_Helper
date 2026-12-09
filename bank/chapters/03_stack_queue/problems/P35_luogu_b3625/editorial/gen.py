import os
import random
import sys


def write_case(out_dir: str, cid: str, grid: list[str]) -> None:
    n = len(grid)
    m = len(grid[0])
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m}\n")
        for row in grid:
            f.write(row + "\n")


def make_snake(n: int, m: int, block_end: bool = False) -> list[str]:
    g = [["." for _ in range(m)] for _ in range(n)]
    for r in range(1, n, 2):
        for c in range(m):
            g[r][c] = "#"
        if (r // 2) % 2 == 0:
            g[r][m - 1] = "."
        else:
            g[r][0] = "."
    if block_end:
        if n >= 2:
            g[n - 2][m - 1] = "#"
        if m >= 2:
            g[n - 1][m - 2] = "#"
    return ["".join(row) for row in g]


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260335)

    # 01: sample
    write_case(out_dir, "01", [".##.#", ".#...", "...#."])
    # 02: 1x1
    write_case(out_dir, "02", ["."])
    # 03: single row blocked
    write_case(out_dir, "03", ["....#...."])
    # 04: 5x5 snake reachable
    write_case(out_dir, "04", make_snake(5, 5, False))
    # 05: 8x8 blocked
    g5 = [["." for _ in range(8)] for _ in range(8)]
    for i in range(8):
        g5[4][i] = "#"
    write_case(out_dir, "05", ["".join(r) for r in g5])

    # 06: 15x15 maze requiring moving up/left
    g6 = [["#" for _ in range(15)] for _ in range(15)]
    # carve winding path
    for r in range(15):
        g6[r][0] = "."
    for c in range(0, 11):
        g6[14][c] = "."
    for r in range(14, 1, -1):
        g6[r][10] = "."
    for c in range(10, 3, -1):
        g6[2][c] = "."
    for r in range(2, 11):
        g6[r][4] = "."
    for c in range(4, 15):
        g6[10][c] = "."
    for r in range(10, 15):
        g6[r][14] = "."
    write_case(out_dir, "06", ["".join(r) for r in g6])

    # 07: 30x30 random sparse
    g7 = [["#" if rng.random() < 0.25 else "." for _ in range(30)] for _ in range(30)]
    g7[0][0] = "."
    g7[29][29] = "."
    write_case(out_dir, "07", ["".join(r) for r in g7])

    # 08: 80x80 long snake reachable
    write_case(out_dir, "08", make_snake(79, 80, False))

    # 09: 100x100 all open (anti-late-visited BFS)
    write_case(out_dir, "09", ["." * 100 for _ in range(100)])

    # 10: 100x100 open except blocked right around destination
    g10 = [["." for _ in range(100)] for _ in range(100)]
    g10[98][99] = "#"
    g10[99][98] = "#"
    write_case(out_dir, "10", ["".join(r) for r in g10])


if __name__ == "__main__":
    main()
