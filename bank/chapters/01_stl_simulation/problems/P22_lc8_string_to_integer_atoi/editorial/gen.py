import os
import sys


def write_case(out_dir: str, cid: str, text: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(text + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    cases = [
        ("01", "   -042"),
        ("02", "1337c0d3"),
        ("03", "words and 987"),
        ("04", "+-12"),
        ("05", ""),
        ("06", "0-1"),
        ("07", "   +0002147483647.99"),
        ("08", "   -0002147483648xyz"),
        ("09", "   +" + ("0" * 5000) + "2147483648"),
        ("10", "   -" + ("0" * 5000) + "999999999999999999999999999999abc"),
    ]
    for cid, text in cases:
        write_case(out_dir, cid, text)


if __name__ == "__main__":
    main()
