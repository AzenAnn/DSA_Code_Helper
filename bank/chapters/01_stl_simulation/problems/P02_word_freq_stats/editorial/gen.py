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
        "endword"
    ))

    # 03: empty / only digits & symbols -> EMPTY
    write_case(out_dir, "03", (
        "5\n"
        "12345 67890 !@#$%^&*()\n"
        "--- +++ === 0000\n"
        "   \n"
    ))

    # 04: K larger than distinct word count + many ties
    words_04 = ["zebra", "apple", "mango", "banana", "cherry", "date", "fig", "grape"]
    lines_04 = ["100"]
    for i in range(3):
        lines_04.append(" ".join(w.upper() if i % 2 == 0 else w for w in reversed(words_04)))
    lines_04.append("Mango! apple? BANANA.")
    write_case(out_dir, "04", "\n".join(lines_04) + "\n")

    # 05: large scale ~300k chars
    vocab = [f"word{chr(97 + (i % 26))}{chr(97 + ((i // 26) % 26))}" for i in range(400)]
    delims = [" ", ", ", ". ", "-", "; ", "\t", "123", "! "]
    lines_05 = ["50"]
    for _ in range(1500):
        parts = []
        for _ in range(25):
            w = vocab[int(rng.paretovariate(1.6)) % len(vocab)]
            if rng.random() < 0.25:
                w = w.upper()
            elif rng.random() < 0.25:
                w = w.capitalize()
            parts.append(w)
            parts.append(rng.choice(delims))
        lines_05.append("".join(parts))
    write_case(out_dir, "05", "\n".join(lines_05) + "\n")


if __name__ == "__main__":
    main()
