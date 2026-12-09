import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260503)
    alphabet = string.digits + string.ascii_uppercase + string.ascii_lowercase  # 62 chars

    # 01: basic
    write_case(out_dir, "01", "tree")

    # 02: case sensitive
    write_case(out_dir, "02", "Aabb")

    # 03: digits + upper + lower equal freq
    write_case(out_dir, "03", "zZ9aA0bB1cC2")

    # 04: length 1
    write_case(out_dir, "04", "Q")

    # 05: all identical
    write_case(out_dir, "05", "7" * 500)

    # 06: 62 chars with distinct frequencies 1..62 shuffled
    chars6 = []
    for idx, ch in enumerate(alphabet):
        chars6.extend([ch] * (idx + 1))
    rng.shuffle(chars6)
    write_case(out_dir, "06", "".join(chars6))

    # 07: all 62 chars with identical frequency 50
    chars7 = list(alphabet) * 50
    rng.shuffle(chars7)
    write_case(out_dir, "07", "".join(chars7))

    # 08: skewed distribution len=10000
    weights = [1.0 / (i + 1) for i in range(len(alphabet))]
    s8 = "".join(rng.choices(alphabet, weights=weights, k=10000))
    write_case(out_dir, "08", s8)

    # 09: many ties len=50000 (each of 50 chars appears in buckets of 1000)
    chars9 = []
    for i in range(50):
        freq = 500 + (i // 5) * 100
        chars9.extend([alphabet[i]] * freq)
    rng.shuffle(chars9)
    write_case(out_dir, "09", "".join(chars9))

    # 10: stress len=150000
    s10 = "".join(rng.choices(alphabet, k=150000))
    write_case(out_dir, "10", s10)


if __name__ == "__main__":
    main()
