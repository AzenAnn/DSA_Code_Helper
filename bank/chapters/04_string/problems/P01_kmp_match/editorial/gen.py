import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str, t: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n{t}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260401)

    # Case 01: sample
    write_case(out_dir, "01", "ababaababab", "abab")

    # Case 02: no match & T longer than S
    write_case(out_dir, "02", "abcdefg", "abcdefgh")

    # Case 03: heavy overlap
    write_case(out_dir, "03", "a" * 30, "a" * 5)

    # Case 04: classic textbook pattern with complex border structure
    pattern4 = "ababcabcacbab"
    parts = [pattern4, "xyz", pattern4[:8] + pattern4, "ab", pattern4]
    s4 = "".join(parts)
    write_case(out_dir, "04", s4, pattern4)

    # Case 05: anti-BF stress test (|S| = 200000, |T| = 50000)
    # S is mostly 'a' with periodic 'b' matches
    t5 = "a" * 49999 + "b"
    s5 = "a" * 100000 + "b" + "a" * 49998 + "b" + "a" * 49999 + "b"
    # Keep total length <= 200000
    s5 = "a" * 80000 + "b" + "a" * 49999 + "b" + "a" * 69998 + "b"
    _ = rng
    write_case(out_dir, "05", s5, t5)


if __name__ == "__main__":
    main()
