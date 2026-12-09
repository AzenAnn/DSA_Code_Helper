import os
import random
import sys


def write_case(out_dir: str, cid: str, content: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260102)

    # 01: basic multi-line
    write_case(out_dir, "01", (
        "5\n"
        "Data Structures and Algorithms are fun!\n"
        "Practice data structures every day, and master algorithms.\n"
        "DATA, algorithms, FUN, fun, FUN!\n"
    ))

    # 02: special delimiters, digits glued, no trailing newline at EOF
    write_case(out_dir, "02", (
        "10\n"
        "C++17_STL-map2026! don't can't won't\n"
        "a1b2c3---STL...map///MAP\n"
        "EOFwordWithoutNewline"
    ))

    # 03: no valid words -> EMPTY
    write_case(out_dir, "03", (
        "5\n"
        "12345 67890 !!! @@@ ### $$$\n"
        "--- ___ +++ === () [] {}\n"
        "   \t   \n"
    ))

    # 04: K > distinct words & many equal-frequency words sorted lexicographically
    words04 = ["zebra", "apple", "mango", "banana", "cherry", "date", "fig", "grape", "kiwi", "lemon"]
    lines04 = ["100"]
    for w in words04:
        lines04.append(f"{w.upper()} {w.capitalize()} {w}")
    lines04.append("alpha beta alpha")
    write_case(out_dir, "04", "\n".join(lines04) + "\n")

    # 05: K=1 boundary with mixed-case tie-break
    write_case(out_dir, "05", (
        "1\n"
        "Beta BETA beta Alpha ALPHA alpha Gamma GAMMA gamma\n"
        "delta DELTA\n"
    ))

    # 06: single-letter words & very long word (length 1000)
    long_w = ("AbCdEfGhIj" * 100)
    write_case(out_dir, "06", (
        "15\n"
        "a!b@c#d$e%f^g&h*i(j)k_l-m+n=o[p]q{r}s;t:u'v\"w,x.y/z\n"
        "Z Y X A A Z\n"
        + long_w + "123" + long_w.lower() + "\n"
    ))

    # 07: words across line breaks must NOT merge + dense punctuation noise
    lines07 = ["20"]
    for i in range(60):
        lines07.append(f"word{i % 5}---...###!!!@@@" + ("pre" if i % 2 == 0 else "fix"))
        lines07.append("suf" + "1234567890" + ("PRE" if i % 3 == 0 else "FIX"))
    write_case(out_dir, "07", "\n".join(lines07) + "\n")

    # 08: medium scale ~60KB many tied frequencies
    vocab08 = [f"{chr(97 + i // 26)}{chr(97 + i % 26)}word" for i in range(600)]
    chunks08 = ["150\n"]
    for i, w in enumerate(vocab08):
        rep = (i % 12) + 1
        line_words = []
        for r in range(rep):
            line_words.append(w.upper() if r % 2 == 0 else w)
        chunks08.append(" ".join(line_words) + "\n")
    write_case(out_dir, "08", "".join(chunks08))

    # 09: Zipf-like diverse vocabulary (~140KB)
    seps = [" ", ", ", ". ", "! ", "? ", "-", "_", "123", "; ", "\n"]
    vocab09 = []
    for i in range(1500):
        w = ""
        x = i + 26
        while x > 0:
            w += chr(97 + (x % 26))
            x //= 26
        vocab09.append(w + "x")
    out09 = ["500\n"]
    cur_len = 0
    while cur_len < 135000:
        r = rng.random()
        if r < 0.4:
            w = vocab09[rng.randrange(30)]
        elif r < 0.75:
            w = vocab09[rng.randrange(250)]
        else:
            w = vocab09[rng.randrange(len(vocab09))]
        if rng.random() < 0.25:
            w = w.upper()
        sep = seps[rng.randrange(len(seps))]
        piece = w + sep
        out09.append(piece)
        cur_len += len(piece)
    write_case(out_dir, "09", "".join(out09) + "\n")

    # 10: large scale stress (~210KB)
    vocab10 = [f"tok{chr(97 + (i // 676) % 26)}{chr(97 + (i // 26) % 26)}{chr(97 + i % 26)}" for i in range(3000)]
    out10 = ["1000\n"]
    cur_len = 0
    while cur_len < 205000:
        w = vocab10[rng.randrange(len(vocab10))] if rng.random() < 0.6 else vocab10[rng.randrange(80)]
        if rng.random() < 0.3:
            w = w.capitalize()
        sep = "\n" if rng.random() < 0.08 else rng.choice([" ", ", ", "-", ".", "99"])
        piece = w + sep
        out10.append(piece)
        cur_len += len(piece)
    write_case(out_dir, "10", "".join(out10))


if __name__ == "__main__":
    main()
