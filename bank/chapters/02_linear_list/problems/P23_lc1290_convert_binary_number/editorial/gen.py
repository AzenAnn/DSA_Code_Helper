import os
import random
import sys


def write_case(out_dir: str, cid: str, bits: list[int]) -> None:
    content = f"{len(bits)}\n" + " ".join(str(b) for b in bits) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260223)

    # 01: basic 101
    write_case(out_dir, "01", [1, 0, 1])
    # 02: single 0
    write_case(out_dir, "02", [0])
    # 03: single 1
    write_case(out_dir, "03", [1])
    # 04: leading zeros
    write_case(out_dir, "04", [0, 0, 0, 0, 1, 0, 1, 1, 0])
    # 05: all zeros (n=20)
    write_case(out_dir, "05", [0] * 20)
    # 06: 30 ones (LC max boundary)
    write_case(out_dir, "06", [1] * 30)
    # 07: 32-bit overflow boundary (1 followed by 31 zeros -> 2^31)
    write_case(out_dir, "07", [1] + [0] * 31)
    # 08: alternating 45 bits
    write_case(out_dir, "08", [i % 2 for i in range(1, 46)])
    # 09: 60 ones (2^60 - 1)
    write_case(out_dir, "09", [1] * 60)
    # 10: 60 random bits
    write_case(out_dir, "10", [1] + [rng.randint(0, 1) for _ in range(59)])


if __name__ == "__main__":
    main()
