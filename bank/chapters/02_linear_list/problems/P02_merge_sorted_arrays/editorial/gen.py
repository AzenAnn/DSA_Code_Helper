import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    lines = [str(len(a))]
    if a:
        lines.append(" ".join(str(x) for x in a))
    lines.append(str(len(b)))
    if b:
        lines.append(" ".join(str(x) for x in b))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260202)

    # 01: basic
    write_case(out_dir, "01", [1, 3, 5, 7, 9], [2, 3, 6, 8, 10, 12])

    # 02: both empty
    write_case(out_dir, "02", [], [])

    # 03: one empty
    write_case(out_dir, "03", [], [-10, 0, 0, 5, 99])

    # 04: duplicates, negatives, disjoint ranges
    write_case(
        out_dir,
        "04",
        [-1000000000, -50, -50, -1, 0, 0, 0, 7],
        [7, 7, 100, 200, 1000000000, 1000000000],
    )

    # 05: large scale n = 100000, m = 100000
    a05 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(100_000))
    b05 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(100_000))
    write_case(out_dir, "05", a05, b05)


if __name__ == "__main__":
    main()
