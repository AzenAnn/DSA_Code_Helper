import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], queries: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {len(queries)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        f.write(" ".join(map(str, queries)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260115)

    write_case(out_dir, "01", [1, 9, 2, 60, 8, 17, 11, 4, 5, 14], [1, 5, 9])
    write_case(out_dir, "02", [42], [1])
    write_case(out_dir, "03", [10, 20, 30, 40, 50], [1, 5, 1, 5, 3, 1, 5])
    write_case(out_dir, "04", [1000000000, 1, 1000000000, 999999999, 1], [1, 2, 3, 4, 5, 3, 1])
    write_case(out_dir, "05", [101, 202, 303, 404, 505], [rng.randint(1, 5) for _ in range(50)])

    a06 = [i * 7 + 3 for i in range(1, 101)]
    q06 = list(range(1, 101)) + list(range(100, 0, -1))
    write_case(out_dir, "06", a06, q06)

    a07 = [rng.randint(1, 1000000) for _ in range(500)]
    q07 = [1 if i % 2 == 0 else 500 for i in range(500)]
    write_case(out_dir, "07", a07, q07)

    a08 = [rng.randint(1, 100000000) for _ in range(3000)]
    q08 = [rng.randint(1, 3000) for _ in range(3000)]
    write_case(out_dir, "08", a08, q08)

    a09 = [rng.randint(1, 1000000000) for _ in range(8000)]
    q09 = [rng.randint(1, 8000) for _ in range(8000)]
    write_case(out_dir, "09", a09, q09)

    a10 = [rng.randint(1, 1000000000) for _ in range(12000)]
    q10 = [rng.randint(1, 12000) for _ in range(10000)]
    write_case(out_dir, "10", a10, q10)


if __name__ == "__main__":
    main()
