import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260137)

    # 01: LC example 1
    write_case(out_dir, "01", [1, 1, 2, 2, 2, 3])

    # 02: LC example 2
    write_case(out_dir, "02", [2, 3, 1, 3, 2])

    # 03: LC example 3
    write_case(out_dir, "03", [-1, 1, -6, 4, 5, -6, 1, 4, 1])

    # 04: all identical
    write_case(out_dir, "04", [-42] * 17)

    # 05: all distinct -> purely descending
    c05 = list(range(-50, 51))
    rng.shuffle(c05)
    write_case(out_dir, "05", c05)

    # 06: extremes & ties
    c06 = [-10000, -10000, 10000, 10000, 0, 0, -9999, 9999, 1, -1, 0]
    rng.shuffle(c06)
    write_case(out_dir, "06", c06)

    # 07: staircase frequencies with multiple tied values per freq
    c07 = []
    for freq in range(1, 21):
        for v in (-freq * 10, freq * 10, freq * 10 + 1):
            c07.extend([v] * freq)
    rng.shuffle(c07)
    write_case(out_dir, "07", c07)

    # 08: narrow range heavy repeats (n=15000)
    c08 = [rng.randint(-100, 100) for _ in range(15000)]
    write_case(out_dir, "08", c08)

    # 09: many tied frequencies (n=20000)
    c09 = []
    for v in range(-2000, 2000):
        c09.extend([v] * 5)
    rng.shuffle(c09)
    write_case(out_dir, "09", c09)

    # 10: large random (n=25000, <= 170 KB)
    c10 = [rng.randint(-10000, 10000) for _ in range(25000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
