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
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260225)

    write_case(out_dir, "01", [1, 2, 4], [1, 3, 4])
    write_case(out_dir, "02", [], [])
    write_case(out_dir, "03", [], [-5, 0, 2, 9])
    write_case(out_dir, "04", [-100, -10, 0, 50], [])
    write_case(
        out_dir,
        "05",
        [-1000000000, -10, -10, 0, 7, 1000000000],
        [-1000000000, -10, 0, 0, 7, 999999999, 1000000000],
    )
    write_case(out_dir, "06", [500], [i // 3 for i in range(3000)])
    write_case(out_dir, "07", [2 * i for i in range(4000)], [2 * i + 1 for i in range(4000)])
    write_case(out_dir, "08", list(range(5000, 10000)), list(range(-5000, 0)))

    a09 = sorted(rng.randint(-1000000000, 1000000000) for _ in range(7500))
    b09 = sorted(rng.randint(-1000000000, 1000000000) for _ in range(7500))
    write_case(out_dir, "09", a09, b09)

    a10 = sorted(rng.randint(-9999, 9999) for _ in range(15000))
    b10 = sorted(rng.randint(-9999, 9999) for _ in range(15000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
