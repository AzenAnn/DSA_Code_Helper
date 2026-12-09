import os
import random
import sys


def write_case(out_dir: str, cid: str, val: int, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {val}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260116)

    write_case(out_dir, "01", 3, [3, 2, 2, 3])
    write_case(out_dir, "02", 2, [0, 1, 2, 2, 3, 0, 4, 2])
    write_case(out_dir, "03", 0, [])
    write_case(out_dir, "04", 7, [7] * 15)
    write_case(out_dir, "05", 99, [1, 2, 3, 4, 5, -99, 98, 100])
    write_case(out_dir, "06", -1000000000, [-1000000000, 1000000000, -1000000000, 0, -1000000000])
    write_case(out_dir, "07", -5, [-5, -5, 1, -5, -5, -5, 2, 3, -5, 4, -5, -5])

    c08 = [7 if i % 2 == 0 else (i % 97) for i in range(5000)]
    write_case(out_dir, "08", 7, c08)

    c09 = [0] * 10000 + [rng.randint(1, 999) for _ in range(5000)]
    write_case(out_dir, "09", 0, c09)

    c10 = [42 if rng.random() < 0.45 else rng.randint(-999, 999) for _ in range(30000)]
    write_case(out_dir, "10", 42, c10)


if __name__ == "__main__":
    main()
