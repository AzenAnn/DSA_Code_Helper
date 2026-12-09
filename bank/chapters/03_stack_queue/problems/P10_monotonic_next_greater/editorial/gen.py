import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n" + " ".join(map(str, arr)) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260310)

    # Case 01: basic sample
    write_case(out_dir, "01", [1, 4, 2, 3, 5])

    # Case 02: n = 1
    write_case(out_dir, "02", [1000000000])

    # Case 03: all equal elements (strictly greater check)
    write_case(out_dir, "03", [77] * 500)

    # Case 04: strictly decreasing
    write_case(out_dir, "04", list(range(1000, 0, -1)))

    # Case 05: strictly increasing
    write_case(out_dir, "05", list(range(1, 1001)))

    # Case 06: 1e9 scale values with duplicates
    pool = [1, 10**9, 10**9 - 1, 500000000, 999999998, 2]
    c6 = [rng.choice(pool) if rng.random() < 0.3 else rng.randint(1, 10**9) for _ in range(1000)]
    write_case(out_dir, "06", c6)

    # Case 07: sawtooth & plateaus (n = 5000)
    c7 = []
    for i in range(5000):
        c7.append((i % 25) // 2 + 1)
    write_case(out_dir, "07", c7)

    # Case 08: random medium-large (n = 30000, values in [1, 99999])
    c8 = [rng.randint(1, 99999) for _ in range(30000)]
    write_case(out_dir, "08", c8)

    # Case 09: wave / increasing blocks (n = 35000, values in [1, 9999])
    c9 = []
    for i in range(35000):
        block = i // 200
        pos = i % 200
        c9.append(1 + (pos * 47 + block * 13) % 9999)
    write_case(out_dir, "09", c9)

    # Case 10: n = 50000 O(n^2)-killer (mostly non-increasing with small local dips)
    c10 = []
    for i in range(50000):
        base = 999 - (i * 990) // 50000
        if i % 15 == 7:
            c10.append(max(1, base - rng.randint(1, 5)))
        else:
            c10.append(base)
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
