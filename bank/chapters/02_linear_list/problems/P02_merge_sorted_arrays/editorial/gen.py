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

    # 03: A empty, B non-empty
    write_case(out_dir, "03", [], [-10, 0, 0, 5, 99])

    # 04: A non-empty, B empty
    write_case(out_dir, "04", [-1000000000, 0, 1000000000], [])

    # 05: duplicates, negatives, disjoint ranges
    write_case(
        out_dir,
        "05",
        [-1000000000, -50, -50, -1, 0, 0, 0, 7],
        [7, 7, 100, 200, 1000000000, 1000000000],
    )

    # 06: extreme imbalance (n=1, m=5000) with duplicates
    write_case(out_dir, "06", [500], [i // 5 for i in range(5000)])

    # 07: perfectly interleaved evens & odds
    write_case(out_dir, "07", [2 * i for i in range(5000)], [2 * i + 1 for i in range(5000)])

    # 08: completely disjoint (all of A > all of B)
    write_case(out_dir, "08", list(range(10000, 20000)), list(range(-10000, 0)))

    # 09: large full-range random (n=10000, m=10000, ~215KB)
    a09 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(10000))
    b09 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(10000))
    write_case(out_dir, "09", a09, b09)

    # 10: large scale n=25000, m=25000 (compact <= 230KB)
    a10 = sorted(rng.randint(-999, 999) for _ in range(25000))
    b10 = sorted(rng.randint(-999, 999) for _ in range(25000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
