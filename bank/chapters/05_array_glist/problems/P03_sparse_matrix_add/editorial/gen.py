import os
import random
import sys


def write_case(
    out_dir: str,
    cid: str,
    rows: int,
    cols: int,
    a: list[tuple[int, int, int]],
    b: list[tuple[int, int, int]],
) -> None:
    a_sorted = sorted(a, key=lambda x: (x[0], x[1]))
    b_sorted = sorted(b, key=lambda x: (x[0], x[1]))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{rows} {cols}\n")
        f.write(f"{len(a_sorted)}\n")
        for r, c, v in a_sorted:
            f.write(f"{r} {c} {v}\n")
        f.write(f"{len(b_sorted)}\n")
        for r, c, v in b_sorted:
            f.write(f"{r} {c} {v}\n")


def nonzero_rand(rng: random.Random, lo: int, hi: int) -> int:
    while True:
        v = rng.randint(lo, hi)
        if v != 0:
            return v


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260503)

    # Case 01: sample
    write_case(
        out_dir, "01", 3, 4,
        [(1, 2, 5), (2, 1, -3), (3, 4, 7)],
        [(1, 2, -5), (2, 1, 8), (2, 3, 4)],
    )

    # Case 02: complete cancellation -> tc = 0
    a2 = [(1, 1, 100), (2, 3, -50), (5, 5, 999999), (10, 2, -1)]
    b2 = [(r, c, -v) for r, c, v in a2]
    write_case(out_dir, "02", 10, 10, a2, b2)

    # Case 03: one matrix empty (ta = 0)
    write_case(
        out_dir, "03", 5, 6,
        [],
        [(1, 1, 7), (3, 4, -2), (5, 6, 15)],
    )

    # Case 04: both matrices empty
    write_case(out_dir, "04", 100000, 100000, [], [])

    # Case 05: completely disjoint interleaved entries
    a5 = [(r, c, nonzero_rand(rng, -50, 50)) for r in range(1, 21) for c in range(1, 21, 2)]
    b5 = [(r, c, nonzero_rand(rng, -50, 50)) for r in range(1, 21) for c in range(2, 21, 2)]
    write_case(out_dir, "05", 20, 20, a5, b5)

    # Case 06: 1 x 100000 single row with 64-bit long long overflow check
    cols6 = sorted(rng.sample(range(1, 100001), 60))
    a6 = []
    b6 = []
    for idx, c in enumerate(cols6):
        if idx % 3 == 0:
            a6.append((1, c, 1500000000 + idx))
            b6.append((1, c, 1500000000 + idx))
        elif idx % 3 == 1:
            a6.append((1, c, -1800000000))
            b6.append((1, c, -1700000000))
        else:
            val = 2000000000 - idx
            a6.append((1, c, val))
            b6.append((1, c, -val))
    write_case(out_dir, "06", 1, 100000, a6, b6)

    # Case 07: 100000 x 1 single column with partial overlap
    rows7 = sorted(rng.sample(range(1, 100001), 300))
    a7, b7 = [], []
    for idx, r in enumerate(rows7):
        if idx % 4 == 0:
            a7.append((r, 1, nonzero_rand(rng, -1000, 1000)))
        elif idx % 4 == 1:
            b7.append((r, 1, nonzero_rand(rng, -1000, 1000)))
        elif idx % 4 == 2:
            v = nonzero_rand(rng, -1000, 1000)
            a7.append((r, 1, v))
            b7.append((r, 1, -v))
        else:
            a7.append((r, 1, nonzero_rand(rng, -1000, 1000)))
            b7.append((r, 1, nonzero_rand(rng, -1000, 1000)))
    write_case(out_dir, "07", 100000, 1, a7, b7)

    # Case 08: high overlap rate (half cancel, half merge)
    coords8 = set()
    while len(coords8) < 1000:
        coords8.add((rng.randint(1, 500), rng.randint(1, 500)))
    a8, b8 = [], []
    for idx, (r, c) in enumerate(sorted(coords8)):
        v = nonzero_rand(rng, -100000, 100000)
        if idx % 2 == 0:
            a8.append((r, c, v))
            b8.append((r, c, -v))
        else:
            a8.append((r, c, v))
            b8.append((r, c, nonzero_rand(rng, -100000, 100000)))
    write_case(out_dir, "08", 500, 500, a8, b8)

    # Case 09: A strictly before B (row boundary merge)
    a9 = [(r, rng.randint(1, 1000), nonzero_rand(rng, -500, 500)) for r in range(1, 501)]
    b9 = [(r, rng.randint(1, 1000), nonzero_rand(rng, -500, 500)) for r in range(501, 1001)]
    write_case(out_dir, "09", 1000, 1000, a9, b9)

    # Case 10: large sparse matrix stress test (100000 x 100000, ta=5000, tb=5000, <= 220KB)
    pool10 = set()
    while len(pool10) < 7500:
        pool10.add((rng.randint(1, 100000), rng.randint(1, 100000)))
    pool10_list = sorted(pool10)
    # 2500 only in A, 2500 only in B, 2500 shared (of which ~800 cancel out)
    rng.shuffle(pool10_list)
    only_a = pool10_list[:2500]
    only_b = pool10_list[2500:5000]
    shared = pool10_list[5000:7500]

    a10 = [(r, c, nonzero_rand(rng, -2000000000, 2000000000)) for r, c in only_a]
    b10 = [(r, c, nonzero_rand(rng, -2000000000, 2000000000)) for r, c in only_b]
    for idx, (r, c) in enumerate(shared):
        v = nonzero_rand(rng, -2000000000, 2000000000)
        a10.append((r, c, v))
        if idx < 800:
            b10.append((r, c, -v))
        else:
            b10.append((r, c, nonzero_rand(rng, -2000000000, 2000000000)))
    write_case(out_dir, "10", 100000, 100000, a10, b10)


if __name__ == "__main__":
    main()
