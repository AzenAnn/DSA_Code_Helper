import os
import random
import sys


def write_case(
    out_dir: str,
    cid: str,
    mat: list[list[int]],
    queries: list[tuple[int, int, int, int]],
) -> None:
    n = len(mat)
    m = len(mat[0])
    q = len(queries)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m} {q}\n")
        for row in mat:
            f.write(" ".join(map(str, row)) + "\n")
        for r1, c1, r2, c2 in queries:
            f.write(f"{r1} {c1} {r2} {c2}\n")


def rand_queries(rng: random.Random, n: int, m: int, q: int, large_bias: bool = False) -> list[tuple[int, int, int, int]]:
    res = []
    for i in range(q):
        if large_bias and i % 3 != 0:
            r1 = rng.randint(1, max(1, n // 4))
            r2 = rng.randint(min(n, (3 * n) // 4 + 1), n)
            c1 = rng.randint(1, max(1, m // 4))
            c2 = rng.randint(min(m, (3 * m) // 4 + 1), m)
        else:
            a, b = rng.randint(1, n), rng.randint(1, n)
            r1, r2 = (a, b) if a <= b else (b, a)
            c, d = rng.randint(1, m), rng.randint(1, m)
            c1, c2 = (c, d) if c <= d else (d, c)
        res.append((r1, c1, r2, c2))
    return res


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260505)

    # Case 01: sample
    write_case(
        out_dir, "01",
        [
            [1, 2, 3, 4],
            [5, 6, 7, 8],
            [9, 10, 11, 12],
        ],
        [(1, 1, 2, 2), (2, 2, 3, 4), (1, 1, 3, 4)],
    )

    # Case 02: 1 x 1 single element
    write_case(out_dir, "02", [[-999999999]], [(1, 1, 1, 1)] * 5)

    # Case 03: single row (1 x 50, q = 100)
    mat3 = [[rng.randint(-100, 100) for _ in range(50)]]
    write_case(out_dir, "03", mat3, rand_queries(rng, 1, 50, 100))

    # Case 04: negative numbers & zero cancellation (10 x 10, q = 50)
    mat4 = [[rng.randint(-50, 50) for _ in range(10)] for _ in range(10)]
    write_case(out_dir, "04", mat4, rand_queries(rng, 10, 10, 50))

    # Case 05: corners, single cells, full rows, full cols, whole matrix (20 x 25)
    mat5 = [[rng.randint(-1000, 1000) for _ in range(25)] for _ in range(20)]
    q5 = [
        (1, 1, 1, 1), (1, 25, 1, 25), (20, 1, 20, 1), (20, 25, 20, 25),
        (1, 1, 1, 25), (20, 1, 20, 25), (1, 1, 20, 1), (1, 25, 20, 25),
        (1, 1, 20, 25),
    ] + rand_queries(rng, 20, 25, 191)
    write_case(out_dir, "05", mat5, q5)

    # Case 06: 64-bit long long overflow test (100 x 100, values ~ +-1e9)
    mat6 = [
        [1000000000 if (i + j) % 5 != 0 else -1000000000 for j in range(100)]
        for i in range(100)
    ]
    q6 = [(1, 1, 100, 100), (1, 1, 99, 99)] + rand_queries(rng, 100, 100, 498, large_bias=True)
    write_case(out_dir, "06", mat6, q6)

    # Case 07: checkerboard +-1 matrix (100 x 100, q = 2000)
    mat7 = [[1 if (i + j) % 2 == 0 else -1 for j in range(100)] for i in range(100)]
    write_case(out_dir, "07", mat7, rand_queries(rng, 100, 100, 2000))

    # Case 08: max matrix dimension (300 x 300, q = 1500, digits 0..9 -> ~202KB <= 250KB)
    mat8 = [[rng.randint(0, 9) for _ in range(300)] for _ in range(300)]
    write_case(out_dir, "08", mat8, rand_queries(rng, 300, 300, 1500, large_bias=True))

    # Case 09: max query count (90 x 90, q = 20000, digits 0..9 -> ~235KB <= 250KB)
    mat9 = [[rng.randint(0, 9) for _ in range(90)] for _ in range(90)]
    write_case(out_dir, "09", mat9, rand_queries(rng, 90, 90, 20000, large_bias=True))

    # Case 10: anti-brute-force stress test (200 x 200, q = 10000, large submatrices -> ~230KB <= 250KB)
    mat10 = [[rng.randint(0, 9) for _ in range(200)] for _ in range(200)]
    write_case(out_dir, "10", mat10, rand_queries(rng, 200, 200, 10000, large_bias=True))


if __name__ == "__main__":
    main()
