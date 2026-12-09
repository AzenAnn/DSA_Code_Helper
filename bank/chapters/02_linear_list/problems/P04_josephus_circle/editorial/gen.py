import os
import sys


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    cases = [
        ("01", "7 3\n"),
        ("02", "1 10\n"),
        ("03", "20 1\n"),
        ("04", "13 100\n"),
        ("05", "2000 1999\n"),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
