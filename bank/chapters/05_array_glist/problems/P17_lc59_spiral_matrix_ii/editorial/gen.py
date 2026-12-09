import os
import sys


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)

    ns = [3, 1, 2, 4, 5, 10, 25, 50, 75, 100]
    for i, n in enumerate(ns, 1):
        with open(os.path.join(out_dir, f"{i:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(f"{n}\n")


if __name__ == "__main__":
    main()
