import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], k: int) -> None:
    content = f"{len(arr)} {k}\n" + " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260228)

    write_case(out_dir, "01", [1, 2, 3, 4, 5], 2)
    write_case(out_dir, "02", [10], 1)
    write_case(out_dir, "03", [10, 20, 30, 40, 50], 5)
    write_case(out_dir, "04", [10, 20, 30, 40, 50], 1)
    write_case(out_dir, "05", [7, 8], 2)
    write_case(out_dir, "06", [-1000000000, 5, 5, 5, 1000000000, 5], 3)
    write_case(out_dir, "07", list(range(1, 102)), 51)
    write_case(out_dir, "08", [rng.randint(-10000, 10000) for _ in range(2000)], 1999)
    write_case(out_dir, "09", [rng.randint(-1000000000, 1000000000) for _ in range(15000)], 15000)
    write_case(out_dir, "10", [rng.randint(-9999, 9999) for _ in range(25000)], 1)


if __name__ == "__main__":
    main()
