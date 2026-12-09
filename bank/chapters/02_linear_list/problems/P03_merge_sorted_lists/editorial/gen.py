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
    rng = random.Random(20260203)

    # 01: basic
    write_case(out_dir, "01", [1, 2, 4, 8], [1, 3, 4, 5, 9])

    # 02: both empty
    write_case(out_dir, "02", [], [])

    # 03: l1 non-empty, l2 empty
    write_case(out_dir, "03", [-5, -1, 0, 10], [])

    # 04: l1 empty, l2 non-empty
    write_case(out_dir, "04", [], [-1000000000, 42, 1000000000])

    # 05: duplicates, extremes, disjoint ranges
    write_case(
        out_dir,
        "05",
        [100, 100, 500, 1000000000],
        [-1000000000, -100, 0, 0, 99, 100],
    )

    # 06: all equal values in both lists
    write_case(out_dir, "06", [7] * 30, [7] * 25)

    # 07: extreme imbalance (n=2, m=5000)
    write_case(out_dir, "07", [-100, 2500], list(range(5000)))

    # 08: strictly alternating zigzag (n=8000, m=8000)
    write_case(out_dir, "08", [2 * i for i in range(8000)], [2 * i + 1 for i in range(8000)])

    # 09: large full-range random (n=10000, m=10000, ~215KB)
    a09 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(10000))
    b09 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(10000))
    write_case(out_dir, "09", a09, b09)

    # 10: large scale n=25000, m=25000 (tests iterative vs recursion depth 50000, compact <= 230KB)
    a10 = sorted(rng.randint(-999, 999) for _ in range(25000))
    b10 = sorted(rng.randint(-999, 999) for _ in range(25000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
