import os
import sys


def write_case(out_dir: str, cid: str, n: int, k: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {k}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)

    cases = [
        ("01", 4, 2),
        ("02", 1, 1),
        ("03", 8, 1),
        ("04", 10, 10),
        ("05", 7, 3),
        ("06", 10, 4),
        ("07", 15, 13),
        ("08", 16, 4),
        ("09", 20, 17),
        ("10", 15, 7),
    ]
    for cid, n, k in cases:
        write_case(out_dir, cid, n, k)


if __name__ == "__main__":
    main()
