import os
import random
import sys


def fmt(grid: list[list[int]]) -> str:
    n = len(grid)
    lines = [str(n)]
    for row in grid:
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260727)

    # 01: sample
    c1 = [[0, 0, 0], [1, 1, 0], [1, 1, 0]]
    # 02: start blocked
    c2 = [[1, 0, 0], [0, 0, 0], [0, 0, 0]]
    # 03: n=1 open
    c3 = [[0]]
    # 04: diagonal-only path (n=8)
    c4 = [[1] * 8 for _ in range(8)]
    for i in range(8):
        c4[i][i] = 0
    # 05: middle wall blocking all 8 directions (n=10)
    c5 = [[0] * 10 for _ in range(10)]
    for j in range(10):
        c5[5][j] = 1
    # 06: snake maze n=25
    n6 = 25
    c6 = [[1] * n6 for _ in range(n6)]
    for r in range(0, n6, 2):
        for c in range(n6):
            c6[r][c] = 0
        if r + 1 < n6:
            if (r // 2) % 2 == 0:
                c6[r + 1][n6 - 1] = 0
            else:
                c6[r + 1][0] = 0
    # 07: n=40 random with guaranteed path + obstacles
    n7 = 40
    c7 = [[1 if rng.random() < 0.35 else 0 for _ in range(n7)] for _ in range(n7)]
    r, c = 0, 0
    c7[0][0] = 0
    while r < n7 - 1 or c < n7 - 1:
        if r < n7 - 1 and (c == n7 - 1 or rng.random() < 0.5):
            r += 1
        else:
            c += 1
        c7[r][c] = 0
    # 08: n=100 all zeros -> 100
    c8 = [[0] * 100 for _ in range(100)]
    # 09: n=100 random sparse obstacles (25%)
    c9 = [[1 if rng.random() < 0.25 else 0 for _ in range(100)] for _ in range(100)]
    c9[0][0] = 0
    c9[99][99] = 0
    # 10: n=100 snake long path
    n10 = 100
    c10 = [[1] * n10 for _ in range(n10)]
    for r in range(0, n10, 2):
        for c in range(n10):
            c10[r][c] = 0
        if r + 1 < n10:
            if (r // 2) % 2 == 0:
                c10[r + 1][n10 - 1] = 0
            else:
                c10[r + 1][0] = 0
    c10[n10 - 1][n10 - 1] = 0
    c10[n10 - 2][n10 - 1] = 0

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, g in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(g))


if __name__ == "__main__":
    main()
