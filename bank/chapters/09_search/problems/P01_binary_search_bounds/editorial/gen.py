import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], queries: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {len(queries)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        for x in queries:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260901)

    # 01: basic duplicates & missing values
    write_case(out_dir, "01", [1, 2, 2, 2, 4, 5, 5, 9], [2, 5, 3, 0, 9, 1, 10])

    # 02: all equal + below/exact/above boundary
    write_case(out_dir, "02", [42] * 10, [41, 42, 43])

    # 03: negatives & extreme boundaries
    arr3 = sorted([-10**9, -10**9, -500, -500, -1, 0, 0, 0, 10**9, 10**9])
    write_case(out_dir, "03", arr3, [-10**9, -999999999, -500, -2, 0, 1, 999999999, 10**9])

    # 04: n=1 single element boundary
    write_case(out_dir, "04", [0], [-1000000000, -1, 0, 1, 1000000000])

    # 05: strictly increasing distinct array (every hit has count=1)
    arr5 = [i * 3 - 300 for i in range(200)]
    q5 = [arr5[0] - 1, arr5[0], arr5[1], arr5[99], arr5[99] + 1, arr5[-1], arr5[-1] + 1]
    q5.extend(rng.randint(-310, 310) for _ in range(100))
    write_case(out_dir, "05", arr5, q5)

    # 06: long head/tail duplicate blocks + isolated middle elements
    arr6 = [-100] * 2400 + list(range(-99, 101)) + [101] * 2400
    q6 = [-101, -100, -99, 0, 100, 101, 102] + [rng.randint(-105, 105) for _ in range(1993)]
    write_case(out_dir, "06", arr6, q6)

    # 07: full-range [-10^9, 10^9] mixed hits & misses (n=10000, q=8000)
    pool7 = sorted(rng.sample(range(-10**9, 10**9 + 1), 2500))
    arr7 = sorted(rng.choice(pool7) for _ in range(10000))
    q7 = [rng.choice(pool7) if rng.random() < 0.7 else rng.randint(-10**9, 10**9) for _ in range(8000)]
    write_case(out_dir, "07", arr7, q7)

    # 08: anti-linear-expand stress: only 5 distinct values in n=30000, q=12000!
    # Kills buggy code that binary-searches once then linearly scans left/right!
    arr8 = [1] * 6000 + [3] * 6000 + [5] * 6000 + [7] * 6000 + [9] * 6000
    q8 = [rng.choice([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) for _ in range(12000)]
    write_case(out_dir, "08", arr8, q8)

    # 09: large distinct full-range (n=13000, q=8500, <= 230KB in & out)
    arr9 = sorted(rng.sample(range(-10**9, 10**9 + 1), 13000))
    q9 = [arr9[rng.randrange(13000)] if i % 2 == 0 else rng.randint(-10**9, 10**9) for i in range(8500)]
    write_case(out_dir, "09", arr9, q9)

    # 10: large comprehensive performance test (n=25000, q=14000, <= 230KB in & out)
    arr10 = sorted(rng.randint(-9999, 9999) for _ in range(25000))
    q10 = [rng.randint(-10500, 10500) for _ in range(14000)]
    write_case(out_dir, "10", arr10, q10)


if __name__ == "__main__":
    main()
