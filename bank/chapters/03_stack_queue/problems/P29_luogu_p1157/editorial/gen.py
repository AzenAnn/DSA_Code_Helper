import os
import sys


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    pairs = [
        (5, 3),
        (1, 1),
        (8, 1),
        (10, 10),
        (8, 4),
        (12, 5),
        (20, 4),
        (20, 17),
        (15, 7),
        (16, 6),
    ]
    for idx, (n, r) in enumerate(pairs, start=1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(f"{n} {r}\n")


if __name__ == "__main__":
    main()
