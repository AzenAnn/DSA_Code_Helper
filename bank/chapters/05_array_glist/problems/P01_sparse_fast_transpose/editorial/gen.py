import os
import random
import sys


def write_case(out_dir: str, cid: str, rows: int, cols: int, triples: list[tuple[int, int, int]]) -> None:
    lines = [f"{rows} {cols} {len(triples)}"]
    for r, c, v in triples:
        lines.append(f"{r} {c} {v}")
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260501)

    # 01: basic sample
    write_case(out_dir, "01", 4, 5, [
        (1, 2, 12), (1, 5, 9), (2, 1, -3), (3, 2, 14), (4, 3, 24),
    ])

    # 02: zero matrix (t = 0)
    write_case(out_dir, "02", 100, 250, [])

    # 03: single column + extreme values
    write_case(out_dir, "03", 5, 1, [
        (1, 1, 1000000000), (2, 1, -1000000000), (5, 1, 42),
    ])

    # 04: single row (1 x 100000) with scattered elements
    write_case(out_dir, "04", 1, 100000, [
        (1, 1, -7), (1, 500, 88), (1, 99999, 1000000000), (1, 100000, -1000000000),
    ])

    # 05: anti-diagonal + diagonal stability (200x200)
    t5 = []
    n5 = 200
    for r in range(1, n5 + 1):
        cols = sorted({r, n5 + 1 - r})
        for c in cols:
            t5.append((r, c, r * 1000 + c))
    write_case(out_dir, "05", n5, n5, t5)

    # 06: dense 20x30 (t = 600)
    t6 = []
    for r in range(1, 21):
        for c in range(1, 31):
            v = (r * 31 - c * 17)
            if v == 0:
                v = 1
            t6.append((r, c, v))
    write_case(out_dir, "06", 20, 30, t6)

    # 07: sparse columns with many empty cols and repeated active cols
    rows7, cols7 = 500, 1000
    coords7 = set()
    active_cols = [1, 7, 13, 256, 512, 999, 1000]
    while len(coords7) < 1200:
        coords7.add((rng.randint(1, rows7), rng.choice(active_cols)))
    t7 = []
    for r, c in sorted(coords7):
        v = rng.randint(-10000, 10000) or 1
        t7.append((r, c, v))
    write_case(out_dir, "07", rows7, cols7, t7)

    # 08: ultra-wide matrix anti-O(cols*t) (rows=50, cols=100000, t=12000, ~180KB)
    coords8 = set()
    while len(coords8) < 12000:
        coords8.add((rng.randint(1, 50), rng.randint(1, 100000)))
    t8 = [(r, c, rng.randint(1, 99) * (1 if rng.random() < 0.5 else -1)) for r, c in sorted(coords8)]
    write_case(out_dir, "08", 50, 100000, t8)

    # 09: large full-value-range sparse transpose (100000x100000, t=10000, ~220KB)
    t9 = []
    for r in range(1, 10001):
        rr = r * 10 - rng.randint(0, 9)
        cc = rng.randint(1, 100000)
        vv = rng.randint(1, 10**9) * (1 if rng.random() < 0.5 else -1)
        t9.append((rr, cc, vv))
    write_case(out_dir, "09", 100000, 100000, t9)

    # 10: 100000x100000 fast-transpose stress (t=14000, ~215KB, cols*t=1.4e9 kills naive!)
    t10 = []
    for i in range(7000):
        r = i * 14 + 1
        c1 = rng.randint(1, 50000)
        c2 = rng.randint(50001, 100000)
        v1 = rng.randint(1, 99) * (1 if rng.random() < 0.5 else -1)
        v2 = rng.randint(1, 99) * (1 if rng.random() < 0.5 else -1)
        t10.append((r, c1, v1))
        t10.append((r, c2, v2))
    write_case(out_dir, "10", 100000, 100000, t10)


if __name__ == "__main__":
    main()
