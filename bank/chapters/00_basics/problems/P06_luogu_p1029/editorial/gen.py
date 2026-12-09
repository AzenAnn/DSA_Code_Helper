import os
import sys


def write_case(out_dir: str, cid: str, x0: int, y0: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{x0} {y0}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    cases = [
        ("01", 3, 60),
        ("02", 10, 5),
        ("03", 6, 15),
        ("04", 2, 2),
        ("05", 99991, 99991),
        ("06", 2, 60060),
        ("07", 3, 98304),
        ("08", 50000, 100000),
        ("09", 17, 86700),
        ("10", 3, 90090),
    ]
    for cid, x0, y0 in cases:
        write_case(out_dir, cid, x0, y0)


if __name__ == "__main__":
    main()
