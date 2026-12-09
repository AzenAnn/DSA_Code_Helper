import os
import random
import sys


def format_matrix(mat) -> str:
    n = len(mat)
    lines = [str(n)]
    for row in mat:
        lines.append(" ".join(str(x) for x in row))
    return "\n".join(lines) + "\n"


def empty_matrix(n: int):
    mat = [[-1] * n for _ in range(n)]
    for i in range(n):
        mat[i][i] = 0
    return mat


def set_edge(mat, u: int, v: int, w: int) -> None:
    mat[u][v] = w
    mat[v][u] = w


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260706)

    # 01: Classic 5-node complete graph
    m1 = [
        [0, 3, 12, 7, 15],
        [3, 0, 5, 11, 9],
        [12, 5, 0, 4, 6],
        [7, 11, 4, 0, 2],
        [15, 9, 6, 2, 0],
    ]

    # 02: Single vertex boundary (n=1)
    m2 = [[0]]

    # 03: Disconnected graph (2 components of size 3)
    m3 = empty_matrix(6)
    for u, v, w in [(0, 1, 4), (1, 2, 5), (0, 2, 8), (3, 4, 2), (4, 5, 7)]:
        set_edge(m3, u, v, w)

    # 04: Sparse connected graph with many -1 entries (n=12)
    n4 = 12
    m4 = empty_matrix(n4)
    for i in range(1, n4):
        p = rng.randint(0, i - 1)
        set_edge(m4, p, i, rng.randint(1, 50))
    for _ in range(15):
        u, v = rng.sample(range(n4), 2)
        set_edge(m4, u, v, rng.randint(1, 100))

    # 05: Equal-weight edges (multiple valid MSTs with same weight, n=25)
    n5 = 25
    m5 = empty_matrix(n5)
    for i in range(n5):
        for j in range(i + 1, n5):
            if rng.random() < 0.6:
                set_edge(m5, i, j, rng.choice([7, 7, 7, 14, 21]))
    for i in range(1, n5):
        set_edge(m5, i - 1, i, 7)

    # 06: One isolated vertex making graph disconnected (n=30)
    n6 = 30
    m6 = empty_matrix(n6)
    isolated = 17
    for i in range(n6):
        for j in range(i + 1, n6):
            if i == isolated or j == isolated:
                continue
            set_edge(m6, i, j, rng.randint(1, 500))

    # 07: Large weights testing 64-bit long long overflow (n=100, <= 120 KB)
    n7 = 100
    m7 = empty_matrix(n7)
    for i in range(n7):
        for j in range(i + 1, n7):
            if rng.random() < 0.7:
                set_edge(m7, i, j, rng.randint(500000000, 1000000000))
    for i in range(1, n7):
        set_edge(m7, i - 1, i, rng.randint(700000000, 999999999))

    # 08: Light shuffled chain hidden among heavy complete edges (n=120)
    n8 = 120
    m8 = empty_matrix(n8)
    for i in range(n8):
        for j in range(i + 1, n8):
            set_edge(m8, i, j, rng.randint(50000, 99999))
    perm8 = list(range(n8))
    rng.shuffle(perm8)
    for i in range(n8 - 1):
        set_edge(m8, perm8[i], perm8[i + 1], rng.randint(1, 100))

    # 09: Large disconnected two cliques (n=180, -1 between halves, <= 170 KB)
    n9 = 180
    m9 = empty_matrix(n9)
    half = n9 // 2
    for i in range(half):
        for j in range(i + 1, half):
            set_edge(m9, i, j, rng.randint(1, 999))
    for i in range(half, n9):
        for j in range(i + 1, n9):
            set_edge(m9, i, j, rng.randint(1, 999))

    # 10: Max-scale dense complete graph (n=200, weights 1..9999 -> ~200 KB)
    n10 = 200
    m10 = empty_matrix(n10)
    for i in range(n10):
        for j in range(i + 1, n10):
            set_edge(m10, i, j, rng.randint(1, 9999))

    cases = [
        ("01", format_matrix(m1)),
        ("02", format_matrix(m2)),
        ("03", format_matrix(m3)),
        ("04", format_matrix(m4)),
        ("05", format_matrix(m5)),
        ("06", format_matrix(m6)),
        ("07", format_matrix(m7)),
        ("08", format_matrix(m8)),
        ("09", format_matrix(m9)),
        ("10", format_matrix(m10)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
