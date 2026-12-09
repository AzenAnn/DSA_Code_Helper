import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str, t: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n{t}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260401)

    # 01: sample
    write_case(out_dir, "01", "ababaababab", "abab")

    # 02: no match & T longer than S
    write_case(out_dir, "02", "abcdefg", "abcdefgh")

    # 03: heavy overlap
    write_case(out_dir, "03", "a" * 30, "a" * 5)

    # 04: classic textbook pattern with complex border structure
    pattern4 = "ababcabcacbab"
    s4 = "".join([pattern4, "xyz", pattern4[:8] + pattern4, "ab", pattern4])
    write_case(out_dir, "04", s4, pattern4)

    # 05: single-char pattern & exact-length match
    write_case(out_dir, "05", "aBaBaBaAaA", "a")

    # 06: case-sensitivity & long near-matches
    t6 = "AbAbAcAbAbAd"
    s6 = "ababacababAd" + t6 + "AbAbAcAbAbA" + t6 + t6.lower() + t6
    write_case(out_dir, "06", s6, t6)

    # 07: Fibonacci word (maximally rich border fallback chains!)
    fa, fb = "a", "ab"
    while len(fb) < 10000:
        fa, fb = fb, fb + fa
    write_case(out_dir, "07", fb[:12000], fa[:610])

    # 08: periodic text with dense overlapping matches (keep output <= 200KB)
    t8 = "ababababab" * 4  # len 40
    s8 = ("abab" * 5000 + "c" + "ab" * 10000)  # ~40000 chars, ~10000 matches (~60KB out)
    write_case(out_dir, "08", s8, t8)

    # 09: anti-BF worst case with ZERO matches (|S|=180000, |T|=30000)
    t9 = "a" * 29999 + "b"
    s9 = "a" * 180000
    write_case(out_dir, "09", s9, t9)

    # 10: anti-BF worst case with multiple matches (|S|=180000, |T|=35000, both .in & .out <= 220KB)
    t10 = "a" * 34999 + "b"
    s10 = "a" * 60000 + "b" + "a" * 34999 + "b" + "a" * 34998 + "b" + "a" * 50000 + "b"
    _ = rng
    write_case(out_dir, "10", s10, t10)


if __name__ == "__main__":
    main()
