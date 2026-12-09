import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260404)

    # Case 01: sample
    write_case(out_dir, "01", "aabcccccaaa")

    # Case 02: equal length after compression -> keep original
    write_case(out_dir, "02", "aabb")

    # Case 03: single character -> keep original
    write_case(out_dir, "03", "Z")

    # Case 04: compression longer than original + case sensitivity
    write_case(out_dir, "04", "abbccdAAbbCCdd")

    # Case 05: case-sensitive compressible string
    write_case(out_dir, "05", "aaaAAAbbbbBBBBcccccCCCCC")

    # Case 06: all adjacent characters distinct (worst-case 2x expansion)
    s6 = "".join(string.ascii_letters[(i * 7) % 52] for i in range(5000))
    # Guarantee no adjacent duplicates
    fixed6 = [s6[0]]
    for ch in s6[1:]:
        if ch == fixed6[-1]:
            ch = "a" if ch != "a" else "b"
        fixed6.append(ch)
    write_case(out_dir, "06", "".join(fixed6))

    # Case 07: single character repeated 12345 times (multi-digit run length)
    write_case(out_dir, "07", "x" * 12345)

    # Case 08: exact boundary: compressed length == original length vs -1
    # 500 runs of length 2 -> original 1000, compressed 1000 (keep original)
    chars = string.ascii_letters
    s8 = "".join(chars[i % 52] * 2 for i in range(500))
    write_case(out_dir, "08", s8)

    # Case 09: large incompressible string (|S| = 200000, mostly runs of 1-2)
    parts9 = []
    total9 = 0
    prev = ""
    while total9 < 200000:
        ch = rng.choice(chars)
        if ch == prev:
            continue
        prev = ch
        run_len = rng.choice([1, 1, 2, 2, 2, 3])
        run_len = min(run_len, 200000 - total9)
        parts9.append(ch * run_len)
        total9 += run_len
    write_case(out_dir, "09", "".join(parts9))

    # Case 10: large highly compressible stress test (|S| = 200000, varied run lengths 1..15000)
    parts10 = []
    total10 = 0
    prev = ""
    run_choices = [1, 2, 5, 9, 10, 11, 99, 100, 101, 999, 1000, 5000, 15000]
    while total10 < 200000:
        ch = rng.choice(chars)
        if ch == prev:
            continue
        prev = ch
        run_len = rng.choice(run_choices)
        run_len = min(run_len, 200000 - total10)
        parts10.append(ch * run_len)
        total10 += run_len
    write_case(out_dir, "10", "".join(parts10))


if __name__ == "__main__":
    main()
