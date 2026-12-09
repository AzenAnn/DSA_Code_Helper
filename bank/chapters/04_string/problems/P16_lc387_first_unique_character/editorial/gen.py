import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260416)
    low = "abcdefghijklmnopqrstuvwxyz"

    # 01: sample 1
    write_case(out_dir, "01", "leetcode")

    # 02: sample 2
    write_case(out_dir, "02", "loveleetcode")

    # 03: sample 3 (-1)
    write_case(out_dir, "03", "aabb")

    # 04: single char
    write_case(out_dir, "04", "z")

    # 05: unique char at very end
    write_case(out_dir, "05", "aabbccddeeffgghhiijjkkllmmnnooppqqrrssttuuvvwwxxyyz")

    # 06: multiple unique chars, earliest is not alphabetically smallest
    write_case(out_dir, "06", "ccbbzzxya")

    # 07: all 26 letters >=2 except 'm' near middle
    others = [c for c in low if c != "m"]
    arr7 = others * 3
    rng.shuffle(arr7)
    arr7.insert(40, "m")
    write_case(out_dir, "07", "".join(arr7))

    # 08: n=100000 unique only at index 99999
    others8 = [c for c in low if c != "q"]
    s8 = "".join(rng.choices(others8, k=99999)) + "q"
    write_case(out_dir, "08", s8)

    # 09: n=100000 no unique char
    s9 = "".join(rng.choices(low, k=50000))
    write_case(out_dir, "09", s9 + s9)

    # 10: n=100000 unique chars 'x' and 'a', 'x' appears earlier
    others10 = [c for c in low if c not in ("x", "a")]
    arr10 = rng.choices(others10, k=99998)
    arr10.insert(43210, "x")
    arr10.insert(76543, "a")
    write_case(out_dir, "10", "".join(arr10))


if __name__ == "__main__":
    main()
