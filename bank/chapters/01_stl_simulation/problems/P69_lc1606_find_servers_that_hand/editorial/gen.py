import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arrival: list[int], load: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{k} {len(arrival)}\n")
        f.write(" ".join(map(str, arrival)) + "\n")
        f.write(" ".join(map(str, load)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260510)

    # 01: basic
    write_case(out_dir, "01", 3, [1, 2, 3, 4, 5], [5, 2, 3, 3, 3])

    # 02: ties sorted ascending
    write_case(out_dir, "02", 3, [1, 2, 3, 4], [1, 2, 1, 2])

    # 03: wrap-around from end to 0
    write_case(out_dir, "03", 3, [1, 2, 3, 4, 8, 9, 10], [5, 2, 10, 3, 1, 2, 2])

    # 04: k=1
    write_case(out_dir, "04", 1, [1, 3, 5, 6, 10, 11], [5, 2, 2, 4, 1, 5])

    # 05: k > n
    write_case(out_dir, "05", 10, [1, 2, 3], [10, 10, 10])

    # 06: exact release & 10^9 + 10^9 overflow guard
    base = 1000000000 - 100
    write_case(out_dir, "06", 2, [base, base + 1, base + 50, base + 51, base + 100], [50, 1000000000, 50, 10, 1000000000])

    # 07: heavy drop burst then release
    write_case(out_dir, "07", 2, [1, 2, 3, 4, 5, 6, 7, 10, 11], [9, 9, 1, 1, 1, 1, 1, 2, 2])

    # 08: medium k=200, n=3000
    arr8, load8 = [], []
    t = 0
    for _ in range(3000):
        t += rng.randint(1, 5)
        arr8.append(t)
        load8.append(rng.randint(50, 800))
    write_case(out_dir, "08", 200, arr8, load8)

    # 09: high wrap-around density k=5000, n=8000
    arr9, load9 = [], []
    t = 0
    for i in range(8000):
        t += rng.randint(1, 3)
        arr9.append(t)
        # Long loads on high indices, short loads on low indices to force wrap-around
        load9.append(rng.randint(1, 10) if (i % 5000) < 50 else rng.randint(5000, 15000))
    write_case(out_dir, "09", 5000, arr9, load9)

    # 10: stress k=10000, n=12000 (~140KB)
    arr10, load10 = [], []
    t = 0
    for _ in range(12000):
        t += rng.randint(1, 4)
        arr10.append(t)
        load10.append(rng.randint(100, 30000))
    write_case(out_dir, "10", 10000, arr10, load10)


if __name__ == "__main__":
    main()
