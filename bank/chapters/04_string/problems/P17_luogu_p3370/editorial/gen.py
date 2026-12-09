import os
import random
import sys


def write_case(out_dir: str, cid: str, strs: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(strs)}\n")
        for s in strs:
            f.write(s + "\n")


def thue_morse(n_steps: int) -> str:
    s = "a"
    for _ in range(n_steps):
        inv = "".join("b" if c == "a" else "a" for c in s)
        s += inv
    return s


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260417)
    alnum = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

    # 01: official sample
    write_case(out_dir, "01", ["abc", "aaaa", "abc", "abcc", "12345"])

    # 02: single string
    write_case(out_dir, "02", ["HelloWorld2026"])

    # 03: all identical
    write_case(out_dir, "03", ["SameString999"] * 100)

    # 04: case sensitivity & leading zeros
    write_case(
        out_dir,
        "04",
        ["abc", "Abc", "aBc", "abC", "ABC", "abc", "123", "0123", "00123", "123", "0"],
    )

    # 05: prefixes and suffixes
    arr5 = ["a" * k for k in range(1, 51)] + ["a" * k for k in range(1, 26)]
    arr5 += ["a" * k + "b" for k in range(1, 30)] + ["b" + "a" * k for k in range(1, 30)]
    rng.shuffle(arr5)
    write_case(out_dir, "05", arr5)

    # 06: anti sum/XOR/palindrome naive hash
    arr6 = [
        "ab", "ba", "ac", "bb", "ad", "bc", "aa", "cc",
        "aab", "aba", "baa", "abb", "bab", "bba",
        "1234", "4321", "1243", "2134", "1324", "1234",
    ]
    write_case(out_dir, "06", arr6)

    # 07: medium random with ~40% duplicates (N=1000)
    pool7 = ["".join(rng.choices(alnum, k=rng.randint(10, 40))) for _ in range(600)]
    arr7 = pool7 + [rng.choice(pool7) for _ in range(400)]
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: long strings len=1500 differing at end (N=110, ~165KB)
    prefix = "".join(rng.choices(alnum, k=1498))
    arr8 = []
    for i in range(90):
        arr8.append(prefix + alnum[i % len(alnum)] + alnum[(i * 7) % len(alnum)])
    for i in range(20):
        arr8.append(arr8[i])
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: N=10000 short strings (~150KB)
    pool9 = ["".join(rng.choices(alnum, k=rng.randint(10, 16))) for _ in range(6500)]
    arr9 = pool9 + [rng.choice(pool9) for _ in range(3500)]
    rng.shuffle(arr9)
    write_case(out_dir, "09", arr9)

    # 10: mixed lengths + Thue-Morse pairs (~165KB)
    tm = thue_morse(9)  # length 512
    tm_inv = "".join("b" if c == "a" else "a" for c in tm)
    arr10 = [tm, tm_inv, tm + tm_inv, tm_inv + tm, tm, tm_inv]
    pool10 = ["".join(rng.choices(alnum, k=rng.randint(20, 60))) for _ in range(2800)]
    arr10.extend(pool10)
    arr10.extend(rng.choice(pool10) for _ in range(1200))
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
