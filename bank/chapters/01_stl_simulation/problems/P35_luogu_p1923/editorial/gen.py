import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260135)

    # 01: basic sample
    write_case(out_dir, "01", 1, [4, 3, 2, 1, 5])

    # 02: k=0 minimum
    write_case(out_dir, "02", 0, [50, 12, 99, 7, 7, 34, 88, 19])

    # 03: k=n-1 maximum with duplicates
    write_case(out_dir, "03", 9, [100, 200, 200, 50, 999, 999, 1, 0, 500, 998])

    # 04: n=1 boundary with max value
    write_case(out_dir, "04", 0, [999999999])

    # 05: all equal elements
    write_case(out_dir, "05", 250, [424242] * 500)

    # 06: strictly descending
    write_case(out_dir, "06", 333, list(range(1000, 0, -1)))

    # 07: heavy duplicates & median
    c07 = [rng.choice([0, 1, 10, 100, 1000, 999999999]) for _ in range(2000)]
    write_case(out_dir, "07", 1000, c07)

    # 08: large ascending with repeated blocks (n=18000)
    c08 = [i // 3 for i in range(18000)]
    write_case(out_dir, "08", 12345, c08)

    # 09: large sawtooth / descending with large values (n=16000)
    c09 = [(16000 - i) * 60000 + (i % 7) * 13 for i in range(16000)]
    write_case(out_dir, "09", 7777, c09)

    # 10: large random full range (n=18000, <= 185 KB)
    c10 = [rng.randint(0, 999999999) for _ in range(18000)]
    write_case(out_dir, "10", 9876, c10)


if __name__ == "__main__":
    main()
