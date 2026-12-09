import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str, t: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n{t}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260409)

    write_case(out_dir, "01", "sadbutsad", "sad")
    write_case(out_dir, "02", "leetcode", "leeto")
    write_case(out_dir, "03", "abc", "abcd")
    write_case(out_dir, "04", "bcdefga", "a")
    write_case(out_dir, "05", "exactmatchstring", "exactmatchstring")
    write_case(out_dir, "06", "mississippi", "issip")
    write_case(out_dir, "07", "aabaaabaaac", "aabaaac")

    # 08: random 5000 with planted needle near end
    s8_list = [rng.choice("abcd") for _ in range(5000)]
    t8 = "".join(rng.choice("efgh") for _ in range(200))
    s8_list[4600:4800] = list(t8)
    write_case(out_dir, "08", "".join(s8_list), t8)

    # 09: worst-case periodic with hit at very end
    s9 = "a" * 9999 + "b"
    t9 = "a" * 2999 + "b"
    write_case(out_dir, "09", s9, t9)

    # 10: worst-case periodic no match
    s10 = "a" * 10000
    t10 = "a" * 4999 + "b"
    write_case(out_dir, "10", s10, t10)


if __name__ == "__main__":
    main()
