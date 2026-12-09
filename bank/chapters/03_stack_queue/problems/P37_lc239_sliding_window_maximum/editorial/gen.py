import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260337)

    write_case(out_dir, "01", 3, [1, 3, -1, -3, 5, 3, 6, 7])
    write_case(out_dir, "02", 1, [-42])
    write_case(out_dir, "03", 6, [5, -1, 9, 2, 9, -8])
    write_case(out_dir, "04", 3, [-100, -50, -200, -10, -30, -5, -99, -1])
    write_case(out_dir, "05", 4, [7] * 15)
    write_case(out_dir, "06", 5, list(range(-20, 21)))
    write_case(out_dir, "07", 5, list(range(20, -21, -1)))

    # 08: strictly decreasing large (20000, k=10000)
    write_case(out_dir, "08", 10000, [10000 - i for i in range(20000)])

    # 09: sawtooth wave (25000, k=5000)
    c09 = [((i * 37) % 19999) - 9999 for i in range(25000)]
    write_case(out_dir, "09", 5000, c09)

    # 10: random large (28000, k=12345)
    c10 = [rng.randint(-10000, 10000) for _ in range(28000)]
    write_case(out_dir, "10", 12345, c10)


if __name__ == "__main__":
    main()
