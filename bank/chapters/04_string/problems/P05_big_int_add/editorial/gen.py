import os
import random
import sys


def write_case(out_dir: str, cid: str, a: str, b: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{a}\n{b}\n")


def rand_digits(rng: random.Random, length: int, allow_leading_zero: bool = False) -> str:
    if length == 0:
        return ""
    first = rng.choice("0123456789" if allow_leading_zero else "123456789")
    rest = "".join(rng.choices("0123456789", k=length - 1))
    return first + rest


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260405)

    # Case 01: sample
    write_case(out_dir, "01", "99999999999999999999", "1")

    # Case 02: all zeros with leading zeros
    write_case(out_dir, "02", "00000000", "000")

    # Case 03: leading zeros on both operands
    write_case(out_dir, "03", "000000123456789", "000987654321")

    # Case 04: huge length difference, no carry
    write_case(out_dir, "04", "1" + "0" * 4998 + "2", "7")

    # Case 05: 5000 nines + 1 (maximum chain carry)
    write_case(out_dir, "05", "9" * 5000, "1")

    # Case 06: 5000 nines + 5000 nines
    write_case(out_dir, "06", "9" * 5000, "9" * 5000)

    # Case 07: alternating carry trap
    a7 = "54" * 2000 + "5"
    b7 = "45" * 2000 + "5"
    write_case(out_dir, "07", a7, b7)

    # Case 08: medium random unequal lengths (1234 digits + 2345 digits)
    write_case(out_dir, "08", rand_digits(rng, 1234), rand_digits(rng, 2345))

    # Case 09: heavy leading zeros + large valid tail (5000 chars each)
    write_case(out_dir, "09", "0" * 2500 + rand_digits(rng, 2500), "0" * 3000 + rand_digits(rng, 2000))

    # Case 10: full scale 5000 digits + 5000 digits random
    write_case(out_dir, "10", rand_digits(rng, 5000), rand_digits(rng, 5000))


if __name__ == "__main__":
    main()
