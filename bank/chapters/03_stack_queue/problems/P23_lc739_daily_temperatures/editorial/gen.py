import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260323)

    write_case(out_dir, "01", [73, 74, 75, 71, 69, 72, 76, 73])
    write_case(out_dir, "02", [65])
    write_case(out_dir, "03", [50] * 100)
    write_case(out_dir, "04", list(range(30, 101)))
    write_case(out_dir, "05", list(range(100, 29, -1)))
    write_case(out_dir, "06", [70] * 20 + [60] * 20 + [70] * 20 + [71] + [70] * 10)
    write_case(out_dir, "07", [30 + (i * 17) % 71 for i in range(500)])
    write_case(out_dir, "08", [rng.randint(30, 100) for _ in range(5000)])
    # Case 09: long flat/decreasing then 100 at end (output ~145 KB)
    arr9 = [99 - (i * 69) // 24998 for i in range(24999)] + [100]
    write_case(out_dir, "09", arr9)
    # Case 10: large random n=30000 (~90 KB input, ~60 KB output)
    write_case(out_dir, "10", [rng.randint(30, 100) for _ in range(30000)])


if __name__ == "__main__":
    main()
