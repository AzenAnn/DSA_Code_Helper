import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, words: list[str]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(words)}\n")
        f.write("\n".join(words) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260112)

    # 01: basic sample
    write_case(out_dir, "01", ["eat", "tea", "tan", "ate", "nat", "bat"])

    # 02: n = 1 single char
    write_case(out_dir, "02", ["z"])

    # 03: duplicate words retained
    write_case(out_dir, "03", ["tea", "eat", "tea", "ate", "eat", "bat", "bat", "tab"])

    # 04: same character set, different counts ("aab" vs "abb")
    write_case(out_dir, "04", ["aab", "aba", "baa", "abb", "bab", "bba", "aabb", "bbaa", "ab"])

    # 05: all words are anagrams of one base word
    base05 = list("algorithm")
    c05 = []
    for _ in range(40):
        rng.shuffle(base05)
        c05.append("".join(base05))
    write_case(out_dir, "05", c05)

    # 06: pairwise distinct groups where sorted key order != first word order!
    # e.g. "za" (key "az", first word "za") vs "bc" (key "bc", first word "bc")
    # By key: "az" < "bc"; by first word: "bc" < "za"! Crucial test!
    write_case(out_dir, "06", ["za", "bc", "yb", "cd", "xa", "de", "m", "a", "z"])

    # 07: max word length 50 & all 26 letters
    alpha = list(string.ascii_lowercase)
    c07 = []
    for g in range(15):
        base = [rng.choice(alpha) for _ in range(50)]
        for _ in range(4):
            w = base[:]
            rng.shuffle(w)
            c07.append("".join(w))
    rng.shuffle(c07)
    write_case(out_dir, "07", c07)

    # 08: medium n = 2000 mixed lengths
    c08 = []
    bases08 = ["".join(rng.choices("abcdefghij", k=rng.randint(3, 12))) for _ in range(300)]
    for _ in range(2000):
        b = list(rng.choice(bases08))
        rng.shuffle(b)
        c08.append("".join(b))
    write_case(out_dir, "08", c08)

    # 09: large groups, high collision, n = 8000
    c09 = []
    bases09 = ["".join(rng.choices("abcdef", k=rng.randint(5, 10))) for _ in range(80)]
    for _ in range(8000):
        b = list(rng.choice(bases09))
        rng.shuffle(b)
        c09.append("".join(b))
    write_case(out_dir, "09", c09)

    # 10: stress test n = 15000, word len 6..14 (total chars ~150k <= 220 KB)
    c10 = []
    bases10 = ["".join(rng.choices(string.ascii_lowercase, k=rng.randint(6, 14))) for _ in range(2500)]
    for _ in range(15000):
        b = list(rng.choice(bases10))
        rng.shuffle(b)
        c10.append("".join(b))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
