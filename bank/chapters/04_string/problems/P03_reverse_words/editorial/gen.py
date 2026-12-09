import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, lines: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(lines)}\n")
        for line in lines:
            f.write(f"{line}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260403)

    # Case 01: sample
    write_case(out_dir, "01", [
        "  hello   world!  ",
        "the sky is blue",
        "   ",
    ])

    # Case 02: single word & blank lines
    write_case(out_dir, "02", [
        "",
        "     ",
        "single",
        "   onlyOne   ",
        "a",
    ])

    # Case 03: excessive leading, trailing, and internal spaces
    write_case(out_dir, "03", [
        " " * 50 + "alpha" + " " * 30 + "beta" + " " * 40,
        " " * 100,
        "first" + " " * 25 + "second" + " " * 25 + "third",
    ])

    # Case 04: punctuation and digits
    write_case(out_dir, "04", [
        "C++17, Python3.11 & DSA_2026!",
        "  3.14 + 2.71 = 5.85  ",
        "a-b-c   (x+y)*z   [0,1]   {k:v}",
        "!!! ??? --- ___",
    ])

    # Case 05: single-char words alternating with spaces
    write_case(out_dir, "05", [
        " ".join(string.ascii_lowercase),
        "  " + "   ".join(string.digits) + "  ",
        "x  y  z  x  y  z",
    ])

    # Case 06: single very long word (length 5000, no spaces)
    long_word = "".join(rng.choices(string.ascii_letters + string.digits, k=5000))
    write_case(out_dir, "06", [
        long_word,
        "   " + long_word[:4990] + "   ",
    ])

    # Case 07: one line with many short words (~2000 words)
    words7 = ["".join(rng.choices(string.ascii_lowercase, k=rng.randint(1, 2))) for _ in range(1800)]
    line7 = " ".join(words7)
    write_case(out_dir, "07", [line7])

    # Case 08: many blank and whitespace-only lines mixed with short lines
    lines8 = []
    for i in range(40):
        if i % 3 == 0:
            lines8.append("")
        elif i % 3 == 1:
            lines8.append(" " * rng.randint(1, 50))
        else:
            lines8.append(f"  word_{i}   val_{i*2}  ")
    write_case(out_dir, "08", lines8)

    # Case 09: random medium batch (T=50)
    alphabet = string.ascii_letters + string.digits + "_-.,!?"
    lines9 = []
    for _ in range(50):
        wc = rng.randint(0, 40)
        if wc == 0:
            lines9.append(" " * rng.randint(0, 15))
        else:
            ws = ["".join(rng.choices(alphabet, k=rng.randint(1, 10))) for _ in range(wc)]
            line = " " * rng.randint(0, 5)
            for idx, w in enumerate(ws):
                if idx > 0:
                    line += " " * rng.randint(1, 4)
                line += w
            line += " " * rng.randint(0, 5)
            lines9.append(line)
    write_case(out_dir, "09", lines9)

    # Case 10: stress test (T=200, total size ~180KB <= 250KB)
    lines10 = []
    for t_idx in range(200):
        if t_idx % 25 == 0:
            lines10.append(" " * rng.randint(0, 200))
            continue
        cur = []
        total_len = 0
        while total_len < 850:
            w = "".join(rng.choices(string.ascii_letters + string.digits, k=rng.randint(2, 12)))
            sp = " " * rng.randint(1, 3)
            cur.append(w)
            cur.append(sp)
            total_len += len(w) + len(sp)
        lines10.append(" " * rng.randint(0, 3) + "".join(cur))
    write_case(out_dir, "10", lines10)


if __name__ == "__main__":
    main()
