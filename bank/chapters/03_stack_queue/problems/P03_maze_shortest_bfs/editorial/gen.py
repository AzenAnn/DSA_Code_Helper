import os
import random
import sys


def write_grid(out_dir: str, cid: str, sx: int, sy: int, ex: int, ey: int, grid: list[list[int]]) -> None:
    r, c = len(grid), len(grid[0])
    lines = [f"{r} {c}", f"{sx} {sy} {ex} {ey}"]
    for row in grid:
        lines.append(" ".join(map(str, row)))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260303)

    # Case 01: basic sample
    write_grid(out_dir, "01", 0, 0, 3, 4, [
        [0, 0, 1, 0, 0],
        [1, 0, 0, 0, 1],
        [0, 0, 1, 0, 0],
        [0, 1, 0, 0, 0],
    ])

    # Case 02: unreachable (blocked wall)
    write_grid(out_dir, "02", 0, 0, 4, 4, [
        [0, 0, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 1, 0],
    ])

    # Case 03: start == end (open)
    write_grid(out_dir, "03", 2, 2, 2, 2, [
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 0, 1, 1],
        [1, 1, 1, 1, 1],
    ])

    # Case 04: snake corridor 41 x 41
    r, c = 41, 41
    g4 = [[0] * c for _ in range(r)]
    for i in range(1, r, 2):
        for j in range(c):
            g4[i][j] = 1
        if (i // 2) % 2 == 0:
            g4[i][c - 1] = 0
        else:
            g4[i][0] = 0
    write_grid(out_dir, "04", 0, 0, r - 1, c - 1, g4)

    # Case 05: 500 x 500 random sparse grid with guaranteed corridor
    r, c = 500, 500
    g5 = [[1 if rng.random() < 0.28 else 0 for _ in range(c)] for _ in range(r)]
    # Clear a winding path to guarantee reachability
    x, y = 0, 0
    g5[x][y] = 0
    while x < r - 1 or y < c - 1:
        if x == r - 1:
            y += 1
        elif y == c - 1:
            x += 1
        elif rng.random() < 0.5:
            x += 1
        else:
            y += 1
        g5[x][y] = 0
    g5[0][0] = 0
    g5[r - 1][c - 1] = 0
    write_grid(out_dir, "05", 0, 0, r - 1, c - 1, g5)


if __name__ == "__main__":
    main()
