#!/usr/bin/env python3
import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
os.makedirs(OUT_DIR, exist_ok=True)


def write_case(idx: int, k: int, words) -> None:
    p = os.path.join(OUT_DIR, f"{idx:02d}.in")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(words)} {k}\n")
        f.write(" ".join(words) + "\n")


def rand_word(rng: random.Random, lo: int = 3, hi: int = 10) -> str:
    L = rng.randint(lo, hi)
    return "".join(rng.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(L))


def main() -> None:
    rng = random.Random(69201)

    # 01: sample 1
    write_case(1, 2, ["i", "love", "leetcode", "i", "love", "coding"])
    # 02: sample 2
    write_case(2, 4, ["the", "day", "is", "sunny", "the", "the", "the", "sunny", "is", "is"])
    # 03: n=1, k=1
    write_case(3, 1, ["algorithm"])
    # 04: all same freq, prefix lexicographical tie-break
    words4 = ["aa", "a", "ab", "aaa", "b", "ba", "a", "aa", "ab", "aaa", "b", "ba"]
    rng.shuffle(words4)
    write_case(4, 4, words4)
    # 05: all identical
    write_case(5, 1, ["hello"] * 50)
    # 06: 20-char words, k=m
    vocab6 = [rand_word(rng, 20, 20) for _ in range(20)]
    words6 = []
    for i, w in enumerate(vocab6):
        words6.extend([w] * ((i % 5) + 1))
    rng.shuffle(words6)
    write_case(6, len(set(words6)), words6)
    # 07: prefix vs length lex order ("aa" < "b")
    words7 = ["b", "aa", "b", "aa", "aaa", "aaa", "ab", "ab", "z", "z", "a", "a"]
    write_case(7, 5, words7)
    # 08: n=5000, k=100
    vocab8 = [rand_word(rng, 4, 9) for _ in range(400)]
    words8 = []
    for i, w in enumerate(vocab8):
        c = max(1, int(80 / ((i + 1) ** 0.65)))
        words8.extend([w] * c)
    while len(words8) < 5000:
        words8.append(rng.choice(vocab8))
    words8 = words8[:5000]
    rng.shuffle(words8)
    write_case(8, 100, words8)
    # 09: n=10000, k=500 many ties
    vocab9 = [f"w{i:04d}" for i in range(2000)]
    words9 = []
    for w in vocab9:
        words9.extend([w] * 5)
    rng.shuffle(words9)
    write_case(9, 500, words9)
    # 10: n=18000, k=1000 (~135KB <= 200KB)
    vocab10 = [rand_word(rng, 4, 8) for _ in range(2500)]
    words10 = [rng.choice(vocab10) for _ in range(18000)]
    write_case(10, 1000, words10)


if __name__ == "__main__":
    main()
