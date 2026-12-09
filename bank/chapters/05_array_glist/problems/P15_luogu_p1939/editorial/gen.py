import os
import random
import sys


def fmt(qs) -> str:
    return f"{len(qs)}\n" + "\n".join(map(str, qs)) + "\n"


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260515)

    c01 = fmt([6, 8, 10])
    c02 = fmt([1, 2, 3])
    c03 = fmt(list(range(4, 13)))
    c04 = fmt([15, 20, 25, 30, 50, 75, 100, 150, 200, 500, 1000])
    c05 = fmt([1 << i for i in range(31)])
    c06 = fmt([(1 << i) - 1 for i in range(2, 31)] + [(1 << i) + 1 for i in range(2, 31)])
    c07 = fmt([rng.randint(10**8, 10**9) for _ in range(50)])
    c08 = fmt([2000000000, 1999999999, 1999999998, 1999999997, 1, 2, 3, 4, 5, 1000000007])
    c09 = fmt([rng.randint(1, 10**9) for _ in range(100)])
    c10 = fmt([rng.randint(10**9, 2 * 10**9) for _ in range(100)])

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
