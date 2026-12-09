import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, n: int, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n}\n{s}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260121)

    low = string.ascii_lowercase
    write_case(out_dir, "01", 1, "qwe")
    write_case(out_dir, "02", 0, low)
    write_case(out_dir, "03", 26, low[::-1])
    write_case(out_dir, "04", 25, "azbycx")
    write_case(out_dir, "05", 13, "nopqrstuvwxyzabcdefghijklm")
    write_case(out_dir, "06", 100, "xyzabcdefz")
    write_case(out_dir, "07", 1000000000, "z")
    write_case(out_dir, "08", 53, "".join(rng.choice(low) for _ in range(5000)))
    write_case(out_dir, "09", 999999999, "".join(rng.choice(low) for _ in range(50000)))
    write_case(out_dir, "10", 77777777, "".join(rng.choice(low) for _ in range(100000)))


if __name__ == "__main__":
    main()
