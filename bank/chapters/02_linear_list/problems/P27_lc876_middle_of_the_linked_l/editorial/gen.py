import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n" + " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260227)

    write_case(out_dir, "01", [1, 2, 3, 4, 5])
    write_case(out_dir, "02", [1, 2, 3, 4, 5, 6])
    write_case(out_dir, "03", [99])
    write_case(out_dir, "04", [10, 20])
    write_case(out_dir, "05", [7, 8, 9])
    write_case(out_dir, "06", [5, 5, 5, 5, 5, 5, 5, 5])
    write_case(out_dir, "07", [-1000000000, -1, 0, 1000000000])
    write_case(out_dir, "08", [rng.randint(-10000, 10000) for _ in range(2001)])
    write_case(out_dir, "09", [rng.randint(-1000000000, 1000000000) for _ in range(15000)])
    write_case(out_dir, "10", [rng.randint(-9999, 9999) for _ in range(25001)])


if __name__ == "__main__":
    main()
