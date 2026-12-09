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

    # 01: basic sample
    write_grid(out_dir, "01", 0, 0, 3, 4, [
        [0, 0, 1, 0, 0],
        [1, 0, 0, 0, 1],
        [0, 0, 1, 0, 0],
        [0, 1, 0, 0, 0],
    ])

    # 02: unreachable (blocked wall)
    write_grid(out_dir, "02", 0, 0, 4, 4, [
        [0, 0, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 1, 0],
    ])

    # 03: start == end (open) -> 0
    write_grid(out_dir, "03", 2, 2, 2, 2, [
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 0, 1, 1],
        [1, 1, 1, 1, 1],
    ])

    # 04: start == end but blocked (wall) -> -1
    write_grid(out_dir, "04", 1, 1, 1, 1, [
        [0, 0, 0],
        [0, 1, 0],
        [0, 0, 0],
    ])

    # 05: 1xN corridor from right to left (tests reversed direction & boundary)
    write_grid(out_dir, "05", 0, 49, 0, 0, [[0] * 50])

    # 06: end is wall (unreachable even if adjacent to open cells)
    write_grid(out_dir, "06", 0, 0, 5, 5, [
        [0, 0, 0, 0, 0, 0],
        [0, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 1, 1, 0, 1, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 1],
    ])

    # 07: snake corridor 41 x 41
    r, c = 41, 41
    g7 = [[0] * c for _ in range(r)]
    for i in range(1, r, 2):
        for j in range(c):
            g7[i][j] = 1
        if (i // 2) % 2 == 0:
            g7[i][c - 1] = 0
        else:
            g7[i][0] = 0
    write_grid(out_dir, "07", 0, 0, r - 1, c - 1, g7)

    # 08: wide open 300 x 300 grid (kills mark-on-pop BFS!)
    g8 = [[0] * 300 for _ in range(300)]
    write_grid(out_dir, "08", 299, 299, 0, 0, g8)

    # 09: 340 x 340 snake corridor (huge shortest path length ~58000, ~231KB)
    r, c = 340, 340
    g9 = [[0] * c for _ in range(r)]
    for i in range(1, r - 1, 2):
        for j in range(c):
            g9[i][j] = 1
        if (i // 2) % 2 == 0:
            g9[i][c - 1] = 0
        else:
            g9[i][0] = 0
    write_grid(out_dir, "09", 0, 0, r - 1, 0, g9)

    # 10: 340 x 340 random sparse grid with guaranteed winding path (~231KB)
    r, c = 340, 340
    g10 = [[1 if rng.random() < 0.28 else 0 for _ in range(c)] for _ in range(r)]
    x, y = 0, 0
    g10[x][y] = 0
    while x < r - 1 or y < c - 1:
        if x == r - 1:
            y += 1
        elif y == c - 1:
            x += 1
        elif rng.random() < 0.5:
            x += 1
        else:
            y += 1
        g10[x][y] = 0
    g10[0][0] = 0
    g10[r - 1][c - 1] = 0
    write_grid(out_dir, "10", 0, 0, r - 1, c - 1, g10)


if __name__ == "__main__":
    main()
