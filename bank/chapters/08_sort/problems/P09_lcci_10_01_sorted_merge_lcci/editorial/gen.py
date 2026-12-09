import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(a)} {len(b)}\n")
        f.write((" ".join(map(str, a)) if a else "") + "\n")
        f.write((" ".join(map(str, b)) if b else "") + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260809)

    # 01: classic sample
    write_case(out_dir, "01", [1, 2, 3], [2, 5, 6])

    # 02: m = 0 boundary
    write_case(out_dir, "02", [], [-5, 0, 3, 3, 9])

    # 03: n = 0 boundary
    write_case(out_dir, "03", [-10, -2, 0, 7, 15], [])

    # 04: negatives & extremes
    a4 = [-10**9, -10**9, -123456789, 0, 10**9]
    b4 = [-10**9, -500, 0, 999999999, 10**9]
    write_case(out_dir, "04", a4, b4)

    # 05: completely disjoint (all A < all B)
    a5 = sorted(rng.randint(-5000, -1) for _ in range(300))
    b5 = sorted(rng.randint(1, 5000) for _ in range(300))
    write_case(out_dir, "05", a5, b5)

    # 06: completely disjoint (all A > all B)
    a6 = sorted(rng.randint(1000, 9999) for _ in range(400))
    b6 = sorted(rng.randint(-9999, 999) for _ in range(400))
    write_case(out_dir, "06", a6, b6)

    # 07: heavy duplicates
    pool = [-100, -5, 0, 0, 7, 42, 100]
    a7 = sorted(rng.choice(pool) for _ in range(2500))
    b7 = sorted(rng.choice(pool) for _ in range(2500))
    write_case(out_dir, "07", a7, b7)

    # 08: very unbalanced lengths (m=5, n=12000)
    a8 = [-50000, -100, 0, 100, 50000]
    b8 = sorted(rng.randint(-60000, 60000) for _ in range(12000))
    write_case(out_dir, "08", a8, b8)

    # 09: large interleaved random (m=10000, n=10000, compact range <= 160KB)
    a9 = sorted(rng.randint(-50000, 50000) for _ in range(10000))
    b9 = sorted(rng.randint(-50000, 50000) for _ in range(10000))
    write_case(out_dir, "09", a9, b9)

    # 10: large full-range stress (m=9000, n=9000, <= 195KB)
    a10 = sorted(rng.randint(-10**9, 10**9) for _ in range(9000))
    b10 = sorted(rng.randint(-10**9, 10**9) for _ in range(9000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
