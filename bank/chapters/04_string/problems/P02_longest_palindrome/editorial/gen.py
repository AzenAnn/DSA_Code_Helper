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

    # 01: basic odd + tie-breaking
    write_case(out_dir, "01", "babad")

    # 02: even length palindrome
    write_case(out_dir, "02", "xyzabbacbaabccba123")

    # 03: all distinct characters
    write_case(out_dir, "03", "abcdefghijklmnopqrstuvwxyz0123456789")

    # 04: case-sensitive & multiple equal-length palindromes
    write_case(out_dir, "04", "Abba12321xyRacecaR98789zMadam")

    # 05: single char minimum boundary
    write_case(out_dir, "05", "Z")

    # 06: all identical chars (length 5000, worst-case O(n^2) center expansion)
    write_case(out_dir, "06", "a" * 5000)

    # 07: alternating periodic string (length 3001, entire string is palindrome)
    write_case(out_dir, "07", "ab" * 1500 + "a")

    # 08: longest palindrome strictly at the very end (length 4000)
    noise8 = "".join(rng.choice("abcdef") for _ in range(3200))
    half8 = "".join(rng.choice("GHIJKL") for _ in range(399))
    pal8 = half8 + "9" + half8[::-1]  # len 799 odd palindrome at suffix
    write_case(out_dir, "08", noise8 + pal8)

    # 09: three equal-length long palindromes -> must return earliest (length 4500)
    h1 = "".join(rng.choice("abcde") for _ in range(400))
    h2 = "".join(rng.choice("fghij") for _ in range(400))
    h3 = "".join(rng.choice("klmno") for _ in range(400))
    p1 = h1 + h1[::-1]  # 800
    p2 = h2 + h2[::-1]  # 800
    p3 = h3 + h3[::-1]  # 800
    sep1 = "".join(rng.choice("12345") for _ in range(700))
    sep2 = "".join(rng.choice("67890") for _ in range(700))
    sep3 = "".join(rng.choice("ABCDE") for _ in range(700))
    write_case(out_dir, "09", sep1 + p1 + sep2 + p2 + sep3 + p3)

    # 10: length 5000 stress test with a long embedded even palindrome
    half = "".join(rng.choice("abcdef0123") for _ in range(1200))
    pal = half + half[::-1]
    prefix = "".join(rng.choice("ghijkl") for _ in range(1300))
    suffix = "".join(rng.choice("mnopqr") for _ in range(1300))
    write_case(out_dir, "10", prefix + pal + suffix)


if __name__ == "__main__":
    main()
