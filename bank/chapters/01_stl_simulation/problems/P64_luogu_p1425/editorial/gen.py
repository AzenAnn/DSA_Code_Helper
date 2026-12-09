import os
import sys


def write_case(out_dir: str, cid: str, a: int, b: int, c: int, d: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{a} {b} {c} {d}\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)

    cases = [
        ("01", 12, 50, 19, 10),
        ("02", 8, 15, 10, 45),
        ("03", 14, 10, 14, 55),
        ("04", 9, 59, 10, 0),
        ("05", 0, 0, 23, 59),
        ("06", 0, 0, 12, 0),
        ("07", 0, 5, 1, 2),
        ("08", 1, 59, 23, 59),
        ("09", 10, 20, 10, 20),
        ("10", 23, 58, 23, 59),
    ]
    for cid, a, b, c, d in cases:
        write_case(out_dir, cid, a, b, c, d)


if __name__ == "__main__":
    main()
