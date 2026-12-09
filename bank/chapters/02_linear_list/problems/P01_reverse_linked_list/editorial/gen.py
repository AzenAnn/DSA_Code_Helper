import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n"
    if arr:
        content += " ".join(str(x) for x in arr) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260201)

    # 01: basic
    write_case(out_dir, "01", [1, 2, 3, 4, 5, 6, 7])

    # 02: empty list
    write_case(out_dir, "02", [])

    # 03: single node
    write_case(out_dir, "03", [42])

    # 04: negatives, extremes, duplicates
    write_case(out_dir, "04", [-1000000000, 0, 7, 7, -5, 1000000000, -5, 12, 0])

    # 05: large scale n = 100000
    arr05 = [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(100_000)]
    write_case(out_dir, "05", arr05)


if __name__ == "__main__":
    main()
