import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260812)

    # 01: official sample
    write_case(out_dir, "01", [3, 6, 9, 1])

    # 02: n=1 boundary -> 0
    write_case(out_dir, "02", [10])

    # 03: n=2 extreme gap 10^9
    write_case(out_dir, "03", [10**9, 0])

    # 04: all equal -> 0
    write_case(out_dir, "04", [123456789] * 50)

    # 05: reversed with duplicates
    arr5 = [100, 100, 95, 40, 40, 12, 12, 5, 0, 0]
    write_case(out_dir, "05", arr5)

    # 06: two tight clusters with huge middle void
    arr6 = [rng.randint(0, 1000) for _ in range(500)] + [
        rng.randint(999999000, 10**9) for _ in range(500)
    ]
    rng.shuffle(arr6)
    write_case(out_dir, "06", arr6)

    # 07: exact arithmetic progression (pigeonhole lower bound test)
    arr7 = [i * 137 + 5 for i in range(1000)]
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: medium multi-cluster distribution (n=8000)
    centers = [0, 50000, 180000, 180500, 9000000, 95000000, 999900000]
    arr8 = [max(0, min(10**9, rng.choice(centers) + rng.randint(-200, 200))) for _ in range(8000)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: large full-range random (n=16000, ~160KB)
    arr9 = [rng.randint(0, 10**9) for _ in range(16000)]
    write_case(out_dir, "09", arr9)

    # 10: large radix carry/boundary stress around powers of 2 & 10 (n=18000, ~175KB)
    arr10 = []
    for _ in range(18000):
        r = rng.random()
        if r < 0.35:
            arr10.append(rng.randint(0, 1024 * 1024))
        elif r < 0.7:
            arr10.append(rng.randint(500000000, 500500000))
        else:
            arr10.append(rng.randint(999000000, 10**9))
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
