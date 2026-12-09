import os
import random
import sys


def fmt(m: int, n: int, mat) -> str:
    lines = [f"{m} {n}"]
    for row in mat:
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines) + "\n"


def has_lucky(mat) -> bool:
    m, n = len(mat), len(mat[0])
    rmin = [min(row) for row in mat]
    cmax = [max(mat[i][j] for i in range(m)) for j in range(n)]
    for i in range(m):
        for j in range(n):
            if mat[i][j] == rmin[i] and mat[i][j] == cmax[j]:
                return True
    return False


def make_planted_lucky(rng: random.Random, m: int, n: int, r0: int, c0: int):
    vals = rng.sample(range(1, 100001), m * n)
    vals.sort()
    # We need m-1 elements smaller than V (for col c0) and n-1 elements larger than V (for row r0)
    idx_v = m - 1
    V = vals[idx_v]
    smaller = vals[:idx_v]
    larger = vals[idx_v + 1:idx_v + 1 + (n - 1)]
    rest = vals[idx_v + 1 + (n - 1):]
    rng.shuffle(smaller)
    rng.shuffle(larger)
    rng.shuffle(rest)
    mat = [[0] * n for _ in range(m)]
    mat[r0][c0] = V
    si = 0
    for i in range(m):
        if i != r0:
            mat[i][c0] = smaller[si]
            si += 1
    li = 0
    for j in range(n):
        if j != c0:
            mat[r0][j] = larger[li]
            li += 1
    ri = 0
    for i in range(m):
        for j in range(n):
            if i != r0 and j != c0:
                mat[i][j] = rest[ri]
                ri += 1
    assert has_lucky(mat)
    return mat


def make_no_lucky(rng: random.Random, m: int, n: int):
    while True:
        vals = rng.sample(range(1, 100001), m * n)
        mat = [vals[i * n:(i + 1) * n] for i in range(m)]
        if not has_lucky(mat):
            return mat


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260521)

    c01 = fmt(3, 3, [[3, 7, 8], [9, 11, 13], [15, 16, 17]])
    c02 = fmt(2, 2, [[1, 4], [3, 2]])
    c03 = fmt(1, 1, [[99999]])
    c04 = fmt(1, 20, [rng.sample(range(1, 10000), 20)])
    c05 = fmt(20, 1, [[x] for x in rng.sample(range(1, 10000), 20)])
    c06 = fmt(3, 4, [[1, 10, 4, 2], [9, 3, 8, 7], [15, 16, 17, 12]])
    c07 = fmt(10, 10, make_planted_lucky(rng, 10, 10, 0, 9))
    c08 = fmt(50, 50, make_no_lucky(rng, 50, 50))
    c09 = fmt(100, 100, make_planted_lucky(rng, 100, 100, 57, 41))
    c10 = fmt(100, 100, make_no_lucky(rng, 100, 100))

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
