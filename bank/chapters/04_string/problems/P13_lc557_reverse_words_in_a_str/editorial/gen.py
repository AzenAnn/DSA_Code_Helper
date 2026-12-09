import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def gen_sentence(rng: random.Random, target_len: int, alphabet: str) -> str:
    words = []
    cur = 0
    while cur < target_len:
        rem = target_len - cur
        if words:
            rem -= 1
        if rem <= 0:
            break
        wlen = min(rem, rng.randint(1, 15))
        words.append("".join(rng.choices(alphabet, k=wlen)))
        cur += wlen + (1 if len(words) > 1 else 0)
    return " ".join(words)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260413)
    letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
    punct = letters + "0123456789.,!?;:'-_+*/()[]"

    # 01: sample 1
    write_case(out_dir, "01", "Let's take LeetCode contest")

    # 02: sample 2
    write_case(out_dir, "02", "Mr Ding")

    # 03: single char
    write_case(out_dir, "03", "A")

    # 04: single word no spaces
    write_case(out_dir, "04", "DataStructuresAndAlgorithms2026")

    # 05: punctuation and digits
    write_case(out_dir, "05", "C++17, STL! a+b=c; 123-456-7890 (ok?) [done]")

    # 06: palindrome words mixed
    write_case(out_dir, "06", "level madam radar hello world noon kayak civic test")

    # 07: single-character words
    write_case(out_dir, "07", " ".join(rng.choices(letters, k=300)))

    # 08: medium sentence ~10000 chars
    write_case(out_dir, "08", gen_sentence(rng, 10000, punct))

    # 09: single huge word 50000 chars
    write_case(out_dir, "09", "".join(rng.choices(letters, k=50000)))

    # 10: full scale 50000 chars multi-word
    write_case(out_dir, "10", gen_sentence(rng, 50000, punct))


if __name__ == "__main__":
    main()
