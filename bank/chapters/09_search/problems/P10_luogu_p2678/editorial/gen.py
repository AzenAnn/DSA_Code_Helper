import os
import random
import sys


def write_case(out_dir: str, cid: str, L: int, M: int, d: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{L} {len(d)} {M}\n")
        for x in d:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260910)

    # 01: official NOIP 2015 sample
    write_case(out_dir, "01", 25, 2, [2, 11, 14, 17, 21])

    # 02: N=0, M=0 boundary
    write_case(out_dir, "02", 1000000000, 0, [])

    # 03: M=0 (cannot remove any rock)
    write_case(out_dir, "03", 100, 0, [10, 25, 28, 60, 95])

    # 04: M=N (can remove all intermediate rocks -> ans = L)
    write_case(out_dir, "04", 1000000000, 5, [1, 2, 3, 999999998, 999999999])

    # 05: tight gap right before finish L (catches forgetting L - last < mid!)
    write_case(out_dir, "05", 100, 1, [30, 60, 99])

    # 06: evenly spaced rocks
    d6 = [i * 10 for i in range(1, 100)]
    write_case(out_dir, "06", 1000, 49, d6)

    # 07: large L=10^9 with sparse rocks
    d7 = sorted(rng.sample(range(1, 10**9), 200))
    write_case(out_dir, "07", 10**9, 75, d7)

    # 08: medium random (N=5000)
    d8 = sorted(rng.sample(range(1, 1000000), 5000))
    write_case(out_dir, "08", 1000000, 2100, d8)

    # 09: large random L=10^9 (N=15000, ~150KB)
    d9 = sorted(rng.sample(range(1, 10**9), 15000))
    write_case(out_dir, "09", 10**9, 9000, d9)

    # 10: large clustered stress L=10^9 (N=18000, ~180KB)
    pts = set()
    while len(pts) < 18000:
        c = rng.randint(1, 9999) * 100000
        for _ in range(20):
            v = c + rng.randint(-5000, 5000)
            if 1 <= v < 10**9:
                pts.add(v)
                if len(pts) == 18000:
                    break
    write_case(out_dir, "10", 10**9, 12000, sorted(pts))


if __name__ == "__main__":
    main()
