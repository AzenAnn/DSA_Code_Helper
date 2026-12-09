import os
import random
import sys


def write_case(out_dir: str, cid: str, strs: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(strs)}\n")
        for s in strs:
            f.write(s + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260414)
    low = "abcdefghijklmnopqrstuvwxyz"

    # 01: sample 1
    write_case(out_dir, "01", ["flower", "flow", "flight"])

    # 02: sample 2 (no common prefix)
    write_case(out_dir, "02", ["dog", "racecar", "car"])

    # 03: single string
    write_case(out_dir, "03", ["algorithm"])

    # 04: all identical
    write_case(out_dir, "04", ["datastructure"] * 12)

    # 05: shortest string is full prefix
    write_case(out_dir, "05", ["prefixtree", "prefixsum", "pre", "prefixcode", "prefix"])

    # 06: differs only at very last character
    base = "".join(rng.choices(low, k=199))
    write_case(out_dir, "06", [base + ch for ch in "abcde"])

    # 07: last string breaks at index 0
    s_same = "leetcode" * 10
    write_case(out_dir, "07", [s_same] * 50 + ["z" + s_same[1:]])

    # 08: n=1000 short strings with common prefix of length 5
    pre = "abxyz"
    arr8 = [pre + "".join(rng.choices(low, k=rng.randint(1, 15))) for _ in range(1000)]
    write_case(out_dir, "08", arr8)

    # 09: n=100, len=1000 all identical
    big = "".join(rng.choices(low, k=1000))
    write_case(out_dir, "09", [big] * 100)

    # 10: n=1000, len=100, prefix of 85 chars broken by last string
    p10 = "".join(rng.choices(low, k=85))
    arr10 = [p10 + "".join(rng.choices(low, k=15)) for _ in range(999)]
    arr10.append(p10[:60] + ("b" if p10[60] == "a" else "a") + "z" * 39)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
