import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260402)

    # Case 01: basic odd + tie-breaking
    write_case(out_dir, "01", "babad")

    # Case 02: even length palindrome
    write_case(out_dir, "02", "xyzabbacbaabccba123")

    # Case 03: all distinct characters (longest palindrome length = 1, earliest = s[0])
    write_case(out_dir, "03", "abcdefghijklmnopqrstuvwxyz0123456789")

    # Case 04: case-sensitive & multiple equal-length palindromes
    write_case(out_dir, "04", "Abba12321xyRacecaR98789zMadam")

    # Case 05: length 5000 stress test with a long embedded even palindrome
    half = "".join(rng.choice("abcdef0123") for _ in range(1200))
    pal = half + half[::-1]  # length 2400 even palindrome
    prefix = "".join(rng.choice("ghijkl") for _ in range(1300))
    suffix = "".join(rng.choice("mnopqr") for _ in range(1300))
    write_case(out_dir, "05", prefix + pal + suffix)


if __name__ == "__main__":
    main()
