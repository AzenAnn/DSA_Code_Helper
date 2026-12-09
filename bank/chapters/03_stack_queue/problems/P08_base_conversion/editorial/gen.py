import os
import sys

DIGITS = "0123456789ABCDEF"


def to_base(val: int, base: int) -> str:
    if val == 0:
        return "0"
    res = []
    while val > 0:
        res.append(DIGITS[val % base])
        val //= base
    return "".join(reversed(res))


def write_case(out_dir: str, cid: str, a: int, s: str, b: int) -> None:
    content = f"{a}\n{s}\n{b}\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    max_u64 = (1 << 64) - 1

    # Case 01: basic sample
    write_case(out_dir, "01", 16, "FF", 2)

    # Case 02: zero edge case
    write_case(out_dir, "02", 10, "0", 2)

    # Case 03: same base with letters
    write_case(out_dir, "03", 16, "DEADBEEF2026", 16)

    # Case 04: 2^64 - 1 from base 2 to base 16
    write_case(out_dir, "04", 2, "1" * 64, 16)

    # Case 05: 2^64 - 1 from base 16 to base 2
    write_case(out_dir, "05", 16, "FFFFFFFFFFFFFFFF", 2)

    # Case 06: 2^64 - 1 from base 10 to base 16
    write_case(out_dir, "06", 10, str(max_u64), 16)

    # Case 07: base 7 to base 13
    write_case(out_dir, "07", 7, to_base(123456789012345, 7), 13)

    # Case 08: base 15 to base 3
    write_case(out_dir, "08", 15, to_base(9876543210987654321, 15), 3)

    # Case 09: power of 2 with many trailing zeros (16 -> 8)
    write_case(out_dir, "09", 16, "1" + "0" * 15, 8)

    # Case 10: large u64 value (> 2^63) from base 11 to base 15
    big_val = (1 << 63) + 1234567890123456789
    write_case(out_dir, "10", 11, to_base(big_val, 11), 15)


if __name__ == "__main__":
    main()
