import os
import random
import sys


def write_case(out_dir: str, cid: str, line: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(line + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260408)
    letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

    write_case(out_dir, "01", "   fly me   to   the moon  ")
    write_case(out_dir, "02", "Hello World")
    write_case(out_dir, "03", "a")
    write_case(out_dir, "04", " " * 25 + "Z" + " " * 30)
    write_case(out_dir, "05", "DataStructuresAndAlgorithms")
    write_case(out_dir, "06", "  Luffy is still   joyboy" + " " * 100)
    write_case(out_dir, "07", " ".join(rng.choice(letters) for _ in range(200)) + "   ")

    # 08: many words ~50KB
    words8 = ["".join(rng.choice(letters) for _ in range(rng.randint(1, 15))) for _ in range(6000)]
    write_case(out_dir, "08", "  ".join(words8) + "   ")

    # 09: 120KB with huge trailing spaces
    w9 = "".join(rng.choice(letters) for _ in range(12345))
    write_case(out_dir, "09", "prefix   words   " + w9 + " " * 100000)

    # 10: single huge word 180KB
    w10 = "".join(rng.choice(letters) for _ in range(180000))
    write_case(out_dir, "10", w10)


if __name__ == "__main__":
    main()
