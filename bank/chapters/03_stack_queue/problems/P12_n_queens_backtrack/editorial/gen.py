import os
import sys


def write_case(out_dir: str, cid: str, n: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    ns = [6, 1, 2, 3, 4, 5, 8, 10, 12, 13]
    for idx, n in enumerate(ns, start=1):
        write_case(out_dir, f"{idx:02d}", n)


if __name__ == "__main__":
    main()
