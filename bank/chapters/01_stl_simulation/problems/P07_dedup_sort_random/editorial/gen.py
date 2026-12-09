import os
import random
import sys


def write_arr(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260107)

    # 01: classic sample
    write_arr(out_dir, "01", [20, 40, 32, 67, 40, 20, 89, 300, 400, 15])

    # 02: single element
    write_arr(out_dir, "02", [42])

    # 03: all identical elements
    write_arr(out_dir, "03", [42] * 100)

    # 04: strictly descending, no duplicates
    write_arr(out_dir, "04", list(range(500, 0, -1)))

    # 05: negatives, zero, and 10^9 boundary values
    c05 = [
        -1_000_000_000, 1_000_000_000, 0, -1, 1, -1_000_000_000, 1_000_000_000,
        0, -999_999_999, 999_999_999, -500, 500, -500, 0,
    ]
    write_arr(out_dir, "05", c05)

    # 06: small range heavy duplicates (n=5000, values in [-50, 50])
    c06 = [rng.randint(-50, 50) for _ in range(5000)]
    write_arr(out_dir, "06", c06)

    # 07: alternating duplicate patterns (n=3000)
    pattern = [10, -20, 30, -20, 10, 0]
    c07 = [pattern[i % len(pattern)] for i in range(3000)]
    write_arr(out_dir, "07", c07)

    # 08: large all-unique integers in [-10^9, 10^9] (n=20000)
    c08 = rng.sample(range(-1_000_000_000, 1_000_000_001), 20000)
    write_arr(out_dir, "08", c08)

    # 09: large high-duplication dataset (n=35000, values in [1, 1000])
    c09 = [rng.randint(1, 1000) for _ in range(35000)]
    write_arr(out_dir, "09", c09)

    # 10: large mixed stress dataset (n=22000, ~40% duplicates, negatives + extremes)
    base10 = [-1_000_000_000, 0, 1_000_000_000] + [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(13000)]
    c10 = list(base10)
    while len(c10) < 22000:
        c10.append(rng.choice(base10))
    rng.shuffle(c10)
    write_arr(out_dir, "10", c10)


if __name__ == "__main__":
    main()
