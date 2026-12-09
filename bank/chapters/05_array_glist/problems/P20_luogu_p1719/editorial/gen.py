import os
import random
import sys


def fmt(n: int, mat) -> str:
    lines = [str(n)]
    for row in mat:
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines) + "\n"


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260520)

    c01 = fmt(4, [
        [0, -2, -7, 0],
        [9, 2, -6, 2],
        [-4, 1, -4, 1],
        [-1, 8, 0, -2],
    ])
    c02 = fmt(1, [[-127]])
    c03 = fmt(5, [[rng.randint(-127, -3) for _ in range(5)] for _ in range(5)])
    c04 = fmt(10, [[rng.randint(1, 127) for _ in range(10)] for _ in range(10)])

    m05 = [[-127 for _ in range(15)] for _ in range(15)]
    m05[7][9] = 88
    c05 = fmt(15, m05)

    m06 = [[-50 for _ in range(20)] for _ in range(20)]
    for i in range(2, 18):
        m06[i][11] = 100
    c06 = fmt(20, m06)

    m07 = [[127 if (i + j) % 2 == 0 else -127 for j in range(30)] for i in range(30)]
    c07 = fmt(30, m07)

    c08 = fmt(60, [[rng.randint(-127, 127) for _ in range(60)] for _ in range(60)])
    c09 = fmt(100, [[rng.randint(-127, 100) for _ in range(100)] for _ in range(100)])
    c10 = fmt(120, [[rng.randint(-127, 127) for _ in range(120)] for _ in range(120)])

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
