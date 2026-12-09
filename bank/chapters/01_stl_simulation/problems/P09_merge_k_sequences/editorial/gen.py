import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    assert len(a) == len(b)
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(a)}\n")
        f.write(" ".join(map(str, a)) + "\n")
        f.write(" ".join(map(str, b)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260109)

    # 01: basic small
    write_case(out_dir, "01", [2, 6, 6, 9, 15], [1, 4, 8, 8, 12])

    # 02: n = 1
    write_case(out_dir, "02", [42], [58])

    # 03: all identical
    write_case(out_dir, "03", [7] * 50, [3] * 50)

    # 04: A huge gaps, B tiny steps -> all answers come from A[0] + B[j]
    n04 = 200
    a04 = [i * 10000 for i in range(n04)]
    b04 = list(range(1, n04 + 1))
    write_case(out_dir, "04", a04, b04)

    # 05: B huge gaps, A tiny steps -> all answers come from A[i] + B[0]
    n05 = 200
    a05 = list(range(5, n05 + 5))
    b05 = [i * 10000 for i in range(n05)]
    write_case(out_dir, "05", a05, b05)

    # 06: 0 and 10^9 extreme values (sum reaches 2*10^9)
    n06 = 100
    a06 = [0] + sorted(rng.randint(999_999_000, 1_000_000_000) for _ in range(n06 - 1))
    b06 = [0] + sorted(rng.randint(999_999_000, 1_000_000_000) for _ in range(n06 - 1))
    a06[-1] = 1_000_000_000
    b06[-1] = 1_000_000_000
    write_case(out_dir, "06", a06, b06)

    # 07: medium random n = 2000
    n07 = 2000
    a07 = sorted(rng.randint(0, 50000) for _ in range(n07))
    b07 = sorted(rng.randint(0, 50000) for _ in range(n07))
    write_case(out_dir, "07", a07, b07)

    # 08: arithmetic progression with many ties, n = 8000
    n08 = 8000
    a08 = [i // 3 * 2 for i in range(n08)]
    b08 = [i // 2 * 3 for i in range(n08)]
    write_case(out_dir, "08", a08, b08)

    # 09: large value range up to 10^9, n = 10000 (keeps file size <= 230 KB)
    n09 = 10000
    a09 = sorted(rng.randint(0, 1_000_000_000) for _ in range(n09))
    b09 = sorted(rng.randint(0, 1_000_000_000) for _ in range(n09))
    write_case(out_dir, "09", a09, b09)

    # 10: max n = 30000 with compact values [0, 999] (keeps file size <= 240 KB)
    n10 = 30000
    a10 = sorted(rng.randint(0, 999) for _ in range(n10))
    b10 = sorted(rng.randint(0, 999) for _ in range(n10))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
