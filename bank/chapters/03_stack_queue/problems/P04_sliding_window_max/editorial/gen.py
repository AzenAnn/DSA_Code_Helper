import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arr: list[int]) -> None:
    content = f"{len(arr)} {k}\n" + " ".join(map(str, arr)) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260304)

    # Case 01: basic sample
    write_case(out_dir, "01", 3, [1, 3, -1, -3, 5, 3, 6, 7])

    # Case 02: k = 1
    write_case(out_dir, "02", 1, [9, -2, 0, 1000000000, -1000000000, 42])

    # Case 03: all negative & k = n
    write_case(out_dir, "03", 10, [-100, -50, -3, -999, -7, -1000000000, -2, -88, -15, -4])

    # Case 04: strictly decreasing + plateaus (stress pop_front)
    n4 = 20000
    a4 = [n4 - i for i in range(n4 // 2)] + [777] * (n4 // 2)
    write_case(out_dir, "04", 5000, a4)

    # Case 05: n = 200000, k = 75000 random
    n5 = 200000
    a5 = [rng.randint(-10**9, 10**9) for _ in range(n5)]
    write_case(out_dir, "05", 75000, a5)


if __name__ == "__main__":
    main()
