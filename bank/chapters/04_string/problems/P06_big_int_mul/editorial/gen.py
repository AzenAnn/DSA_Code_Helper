import os
import random
import sys


def write_case(out_dir: str, cid: str, a: str, b: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{a}\n{b}\n")


def rand_digits(rng: random.Random, length: int) -> str:
    return rng.choice("123456789") + "".join(rng.choices("0123456789", k=length - 1))


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260406)

    # Case 01: sample
    write_case(out_dir, "01", "123456789", "987654321")

    # Case 02: multiply by zero
    write_case(out_dir, "02", "98765432101234567890987654321", "0")

    # Case 03: zero times zero with leading zeros
    write_case(out_dir, "03", "00000", "000")

    # Case 04: power of 10 and leading zeros
    write_case(out_dir, "04", "0001000000000000", "00502003004")

    # Case 05: single digit * 1000-digit number
    write_case(out_dir, "05", "9", rand_digits(rng, 1000))

    # Case 06: leading zeros on both numbers (small-medium)
    write_case(out_dir, "06", "0" * 50 + "999999999999", "0" * 30 + "100000000001")

    # Case 07: medium random (250 digits * 350 digits)
    write_case(out_dir, "07", rand_digits(rng, 250), rand_digits(rng, 350))

    # Case 08: repunit square (500 ones * 500 ones -> heavy carry propagation)
    write_case(out_dir, "08", "1" * 500, "1" * 500)

    # Case 09: max carry stress (1000 nines * 1000 nines)
    write_case(out_dir, "09", "9" * 1000, "9" * 1000)

    # Case 10: full scale 1000 digits * 1000 digits random
    write_case(out_dir, "10", rand_digits(rng, 1000), rand_digits(rng, 1000))


if __name__ == "__main__":
    main()
