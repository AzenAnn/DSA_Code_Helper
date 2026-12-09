import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260412)
    alpha = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

    # 01: classic odd sample
    write_case(out_dir, "01", "babad")

    # 02: classic even sample
    write_case(out_dir, "02", "cbbd")

    # 03: single char
    write_case(out_dir, "03", "Z")

    # 04: all distinct chars
    write_case(out_dir, "04", alpha)

    # 05: whole string even palindrome
    half = "".join(rng.choices("abcdef012345", k=120))
    write_case(out_dir, "05", half + half[::-1])

    # 06: multiple equal-length palindromes (tie-breaking)
    write_case(out_dir, "06", "xyzabccba123racecar456deffed789level")

    # 07: case sensitivity and digits
    write_case(out_dir, "07", "AaBbA1234321aBbA9999999")

    # 08: n=1000 with embedded palindrome of length 201
    p_half = "".join(rng.choices("abcde", k=100))
    pal = p_half + "X" + p_half[::-1]
    left = "".join(rng.choices(alpha, k=400))
    right = "".join(rng.choices(alpha, k=399))
    write_case(out_dir, "08", left + pal + right)

    # 09: all identical chars n=2000
    write_case(out_dir, "09", "a" * 2000)

    # 10: n=2000 periodic + embedded even palindrome near end
    base = list("ab" * 1000)
    p2 = "".join(rng.choices("0123456789", k=150))
    pal2 = p2 + p2[::-1]
    pos = 1400
    base[pos : pos + len(pal2)] = list(pal2)
    # break periodicity slightly so pal2 is unique longest
    for idx in range(0, 1400, 17):
        base[idx] = rng.choice("CDEFGH")
    write_case(out_dir, "10", "".join(base))


if __name__ == "__main__":
    main()
