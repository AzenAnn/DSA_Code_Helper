import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], qs: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(a)} {len(qs)}\n")
        f.write(" ".join(map(str, a)) + "\n")
        f.write(" ".join(map(str, qs)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260129)

    # 01
    write_case(out_dir, "01", [1, 3, 3, 3, 5, 7, 9, 11, 13, 15, 15], [1, 3, 6, 15])

    # 02: min/max and out-of-range
    write_case(out_dir, "02", [10, 20, 20, 30, 40], [0, 9, 10, 20, 25, 40, 41, 1000000000])

    # 03: n=1
    write_case(out_dir, "03", [42], [0, 41, 42, 43])

    # 04: all equal
    write_case(out_dir, "04", [7] * 500, [6, 7, 8, 0, 7])

    # 05: 0 and 1e9 extremes
    write_case(out_dir, "05", [0, 0, 1, 999999999, 1000000000, 1000000000], [0, 1, 2, 999999999, 1000000000])

    # 06: large repeated blocks
    c06 = []
    for v in range(0, 100, 5):
        c06.extend([v] * 30)
    q06 = list(range(0, 105))
    write_case(out_dir, "06", c06, q06)

    # 07: all miss queries (even numbers only in array, odd queries)
    c07 = [i * 2 for i in range(1, 1001)]
    q07 = [0] + [i * 2 + 1 for i in range(1, 1001)] + [2002]
    write_case(out_dir, "07", c07, q07)

    # 08: n=8000, m=8000 (<= 175KB)
    c08 = sorted(rng.randint(0, 100000000) for _ in range(8000))
    q08 = [c08[rng.randint(0, 7999)] if i % 2 == 0 else rng.randint(0, 100000000) for i in range(8000)]
    write_case(out_dir, "08", c08, q08)

    # 09: n=15000, m=12000 high duplication (values <= 99999 -> <= 170KB)
    c09 = sorted(rng.randint(0, 5000) for _ in range(15000))
    q09 = [rng.randint(0, 5200) for _ in range(12000)]
    write_case(out_dir, "09", c09, q09)

    # 10: n=20000, m=12000 (values <= 99999 -> 32000 * ~5.8B <= 190KB)
    c10 = sorted(rng.randint(0, 99999) for _ in range(20000))
    q10 = [c10[rng.randint(0, 19999)] if i % 3 != 0 else rng.randint(0, 100005) for i in range(12000)]
    write_case(out_dir, "10", c10, q10)


if __name__ == "__main__":
    main()
