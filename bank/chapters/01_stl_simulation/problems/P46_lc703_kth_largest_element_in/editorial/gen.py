import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, init_nums: list[int], adds: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{k} {len(init_nums)} {len(adds)}\n")
        f.write(" ".join(map(str, init_nums)) + "\n")
        f.write(" ".join(map(str, adds)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260146)

    # 01: LC example
    write_case(out_dir, "01", 3, [4, 5, 8, 2], [3, 5, 10, 9, 4])

    # 02: n=0, k=1
    write_case(out_dir, "02", 1, [], [-5, -10, -2, 0, -1, 100, 50, 100])

    # 03: n = k - 1
    write_case(out_dir, "03", 5, [10, 20, 30, 40], [5, 25, 35, 50, 15, 45])

    # 04: all negatives & extremes
    write_case(
        out_dir,
        "04",
        4,
        [-1000000, -500, -1000000, -1, -2],
        [-999999, -3, -1000000, 0, 1000000, -1, 1000000],
    )

    # 05: all adds smaller than current kth largest
    write_case(
        out_dir,
        "05",
        5,
        [1000, 900, 800, 700, 600, 100, 50],
        [599, 500, -100, 0, 599, 598, -1000000],
    )

    # 06: strictly increasing stream
    write_case(out_dir, "06", 50, list(range(1, 51)), list(range(51, 551)))

    # 07: strictly decreasing + equal stream
    write_case(out_dir, "07", 20, [500] * 10 + list(range(1000, 950, -1)), list(range(950, 700, -1)) + [990] * 50)

    # 08: small k=10, n=5000, q=15000
    c08_init = [rng.randint(-100000, 100000) for _ in range(5000)]
    c08_adds = [rng.randint(-100000, 100000) for _ in range(15000)]
    write_case(out_dir, "08", 10, c08_init, c08_adds)

    # 09: large k=5000, n=8000, q=12000
    c09_init = [rng.randint(-500000, 500000) for _ in range(8000)]
    c09_adds = [rng.randint(-500000, 500000) for _ in range(12000)]
    write_case(out_dir, "09", 5000, c09_init, c09_adds)

    # 10: large random k=1000, n=10000, q=15000 (<= 195 KB)
    c10_init = [rng.randint(-1000000, 1000000) for _ in range(10000)]
    c10_adds = [rng.randint(-1000000, 1000000) for _ in range(15000)]
    write_case(out_dir, "10", 1000, c10_init, c10_adds)


if __name__ == "__main__":
    main()
