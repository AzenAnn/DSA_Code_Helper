import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str, t: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n{t}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260415)
    low = "abcdefghijklmnopqrstuvwxyz"

    # 01: sample 1
    write_case(out_dir, "01", "anagram", "nagaram")

    # 02: sample 2
    write_case(out_dir, "02", "rat", "car")

    # 03: different lengths
    write_case(out_dir, "03", "abcd", "abcde")

    # 04: single char true
    write_case(out_dir, "04", "q", "q")

    # 05: same charset different counts
    write_case(out_dir, "05", "aabbccddee", "aaabbcddde")

    # 06: same ASCII sum and XOR trap (a+d == b+c and aa XOR == bb XOR)
    write_case(out_dir, "06", "aacd", "bbbc")

    # 07: reversed string n=1000
    s7 = "".join(rng.choices(low, k=1000))
    write_case(out_dir, "07", s7, s7[::-1])

    # 08: large true anagram n=50000
    s8 = list("".join(rng.choices(low, k=50000)))
    t8 = s8[:]
    rng.shuffle(t8)
    write_case(out_dir, "08", "".join(s8), "".join(t8))

    # 09: large false differing by 1 char n=50000
    s9 = list("".join(rng.choices(low, k=50000)))
    t9 = s9[:]
    rng.shuffle(t9)
    t9[25000] = "b" if t9[25000] == "a" else "a"
    write_case(out_dir, "09", "".join(s9), "".join(t9))

    # 10: balanced 26 letters n=50000 true
    s10 = list((low * 1924)[:50000])
    t10 = s10[:]
    rng.shuffle(s10)
    rng.shuffle(t10)
    write_case(out_dir, "10", "".join(s10), "".join(t10))


if __name__ == "__main__":
    main()
