import os
import sys


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    values = [3, 1, 10, 31, 64, 100, 1000, 5000, 10000, 15000]
    for idx, n in enumerate(values, start=1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(f"{n}\n")


if __name__ == "__main__":
    main()
