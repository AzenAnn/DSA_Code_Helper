import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, text: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(text + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260119)

    write_case(out_dir, "01", "Hello")
    write_case(out_dir, "02", "here")
    write_case(out_dir, "03", "LOVELY")
    write_case(out_dir, "04", "Hello, World! C++17 & Python 3.12")
    write_case(out_dir, "05", "A")
    write_case(out_dir, "06", "@AZ[\\]^_`az{|}~ 0129 !?")
    write_case(out_dir, "07", string.ascii_uppercase + string.ascii_lowercase)

    pool = string.ascii_letters + string.digits + "   !@#$%^&*()-_=+[]{};:,.<>?/"
    s08 = "A" + "".join(rng.choice(pool) for _ in range(4998)) + "Z"
    write_case(out_dir, "08", s08)

    pool_upper = string.ascii_uppercase + "     "
    s09 = "X" + "".join(rng.choice(pool_upper) for _ in range(49998)) + "Y"
    write_case(out_dir, "09", s09)

    s10 = "M" + "".join(rng.choice(pool) for _ in range(99998)) + "N"
    write_case(out_dir, "10", s10)


if __name__ == "__main__":
    main()
