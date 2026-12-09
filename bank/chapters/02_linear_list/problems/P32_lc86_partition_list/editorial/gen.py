import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], x: int) -> None:
    lines = [f"{len(arr)} {x}"]
    if arr:
        lines.append(" ".join(str(v) for v in arr))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260232)

    write_case(out_dir, "01", [1, 4, 3, 2, 5, 2], 3)
    write_case(out_dir, "02", [], 0)
    write_case(out_dir, "03", [5], 5)
    write_case(out_dir, "04", [9, 1, 5, 3, 7], 10)
    write_case(out_dir, "05", [10, 20, 15, 10, 30], 10)
    write_case(out_dir, "06", [3, 1, 3, 2, 3, 0, 3, 4, 3, -1], 3)
    write_case(out_dir, "07", [1000000000, -1000000000, 0, -999999999, 999999999], 0)
    write_case(out_dir, "08", list(range(2000, 0, -1)), 1000)
    write_case(out_dir, "09", [rng.randint(-1000000000, 1000000000) for _ in range(15000)], 0)
    write_case(out_dir, "10", [rng.randint(-9999, 9999) for _ in range(25000)], -500)


if __name__ == "__main__":
    main()
