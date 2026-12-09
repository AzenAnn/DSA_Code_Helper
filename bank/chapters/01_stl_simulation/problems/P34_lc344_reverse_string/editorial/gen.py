import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260134)

    # 01
    write_case(out_dir, "01", "hello")

    # 02
    write_case(out_dir, "02", "Hannah")

    # 03: length 1
    write_case(out_dir, "03", "Z")

    # 04: palindrome
    write_case(out_dir, "04", "abcdcba12321abcdcba")

    # 05: sentence with spaces & punctuation
    write_case(out_dir, "05", "A man, a plan, a canal: Panama!")

    # 06: full printable non-space ASCII
    printable_no_space = "".join(chr(c) for c in range(33, 127))
    write_case(out_dir, "06", printable_no_space)

    # 07: length 2
    write_case(out_dir, "07", "aB")

    # 08: length 10000
    alpha = string.ascii_letters + string.digits + "!@#$%^&*()-_=+[]"
    write_case(out_dir, "08", "".join(rng.choice(alpha) for _ in range(10000)))

    # 09: length 50000 with internal spaces (guaranteed non-space ends)
    alpha_sp = string.ascii_letters + string.digits + " ,.;:?!"
    mid = "".join(rng.choice(alpha_sp) for _ in range(49998))
    write_case(out_dir, "09", "S" + mid + "E")

    # 10: max length 100000 (100KB <= 200KB)
    mid10 = "".join(rng.choice(alpha_sp) for _ in range(99998))
    write_case(out_dir, "10", "A" + mid10 + "Z")


if __name__ == "__main__":
    main()
