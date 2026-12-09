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

    # Case 01: basic sample
    write_case(out_dir, "01", 4, 5, [
        (1, 2, 12),
        (1, 5, 9),
        (2, 1, -3),
        (3, 2, 14),
        (4, 3, 24),
    ])

    # Case 02: zero matrix (t = 0)
    write_case(out_dir, "02", 100, 250, [])

    # Case 03: single column + extreme values
    write_case(out_dir, "03", 5, 1, [
        (1, 1, 1000000000),
        (2, 1, -1000000000),
        (5, 1, 42),
    ])

    # Case 04: sparse columns with many empty cols and repeated active cols
    rows4, cols4 = 500, 1000
    coords4 = set()
    active_cols = [1, 7, 13, 256, 512, 999, 1000]
    while len(coords4) < 1200:
        coords4.add((rng.randint(1, rows4), rng.choice(active_cols)))
    t4 = []
    for r, c in sorted(coords4):
        v = rng.randint(-10000, 10000)
        if v == 0:
            v = 1
        t4.append((r, c, v))
    write_case(out_dir, "04", rows4, cols4, t4)

    # Case 05: large stress test (rows=100000, cols=100000, t=200000)
    rows5, cols5 = 100000, 100000
    # Generate 200000 strictly row-major ordered distinct (r, c)
    t5 = []
    for r in range(1, rows5 + 1):
        c1 = rng.randint(1, cols5 // 2)
        c2 = rng.randint(cols5 // 2 + 1, cols5)
        v1 = rng.randint(1, 10**9) * (1 if rng.random() < 0.5 else -1)
        v2 = rng.randint(1, 10**9) * (1 if rng.random() < 0.5 else -1)
        t5.append((r, c1, v1))
        t5.append((r, c2, v2))
    write_case(out_dir, "05", rows5, cols5, t5)


if __name__ == "__main__":
    main()
