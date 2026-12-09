import os
import random
import sys


def write_case(out_dir: str, cid: str, pattern: str, words: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(pattern + "\n" + " ".join(words) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260501)

    # 01: basic true
    write_case(out_dir, "01", "abba", ["dog", "cat", "cat", "dog"])

    # 02: different chars -> same word (false)
    write_case(out_dir, "02", "abba", ["dog", "dog", "dog", "dog"])

    # 03: same char -> different words (false)
    write_case(out_dir, "03", "abba", ["dog", "cat", "cat", "fish"])

    # 04: length mismatch
    write_case(out_dir, "04", "abcba", ["alpha", "beta", "gamma", "beta"])

    # 05: n=1 boundary
    write_case(out_dir, "05", "z", ["onlyword"])

    # 06: single-letter words swapped (true)
    write_case(out_dir, "06", "abbaab", ["b", "a", "a", "b", "b", "a"])

    # 07: all 26 letters bijection (true)
    alpha = "abcdefghijklmnopqrstuvwxyz"
    pat7 = alpha + alpha[::-1] + "aabbcc"
    wmap7 = {c: f"word{chr(ord('z') - (ord(c) - ord('a')))}x" for c in alpha}
    write_case(out_dir, "07", pat7, [wmap7[c] for c in pat7])

    # 08: long valid bijection (len=2000)
    alpha = "abcdefghijklmnopqrstuvwxyz"
    wmap8 = {c: f"tok{c}{i:02d}" for i, c in enumerate(alpha)}
    pat8 = "".join(rng.choice(alpha) for _ in range(2000))
    write_case(out_dir, "08", pat8, [wmap8[c] for c in pat8])

    # 09: conflict at very last position (len=4000)
    wmap9 = {c: f"seg{c}val" for c in alpha}
    pat9 = "".join(rng.choice(alpha[:20]) for _ in range(3999)) + "a"
    words9 = [wmap9[c] for c in pat9]
    words9[-1] = "segbval"
    write_case(out_dir, "09", pat9, words9)

    # 10: stress len=5000, subtle reverse-map collision near end
    wmap10 = {c: f"k{c}node" for c in alpha[:25]}
    pat10_list = [rng.choice(alpha[:25]) for _ in range(4999)] + ["z"]
    words10 = [wmap10[c] for c in pat10_list[:-1]] + [wmap10["a"]]
    write_case(out_dir, "10", "".join(pat10_list), words10)


if __name__ == "__main__":
    main()
