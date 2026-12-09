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
    rng = random.Random(20260120)

    write_case(out_dir, "01", "234")
    write_case(out_dir, "02", "Ca 45")
    write_case(out_dir, "03", "A")
    write_case(out_dir, "04", "     ")
    write_case(out_dir, "05", "   Noip   2018   PJ   ")
    write_case(out_dir, "06", "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789")
    write_case(out_dir, "07", "a b c d e 1 2 3 4 5 Z")

    alnum = string.ascii_letters + string.digits
    c08 = "".join(" " if rng.random() < 0.2 else rng.choice(alnum) for _ in range(5000))
    write_case(out_dir, "08", c08)

    c09 = "".join(" " if rng.random() < 0.85 else rng.choice(alnum) for _ in range(50000))
    write_case(out_dir, "09", c09)

    c10 = "".join(" " if rng.random() < 0.35 else rng.choice(alnum) for _ in range(100000))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
