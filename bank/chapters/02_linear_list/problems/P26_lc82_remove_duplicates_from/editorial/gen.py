import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    lines = [str(len(arr))]
    if arr:
        lines.append(" ".join(str(x) for x in arr))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260226)

    write_case(out_dir, "01", [1, 2, 3, 3, 4, 4, 5])
    write_case(out_dir, "02", [])
    write_case(out_dir, "03", [5, 5, 5, 5, 5])
    write_case(out_dir, "04", [1, 1, 1, 2, 3, 4, 4, 4])
    write_case(out_dir, "05", [-10, -5, 0, 3, 8, 15, 22])
    write_case(out_dir, "06", [1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 7, 7])
    write_case(out_dir, "07", [-1000000000, -1000000000, -999999999, 0, 0, 1000000000])

    # 08: alternating unique and duplicate blocks (n=2000)
    a08 = []
    v = -500
    while len(a08) < 2000:
        cnt = 1 if v % 3 == 0 else rng.randint(2, 4)
        for _ in range(min(cnt, 2000 - len(a08))):
            a08.append(v)
        v += 1
    write_case(out_dir, "08", a08)

    # 09: large full-range low duplicates (n=15000)
    base09 = sorted(rng.randint(-1000000000, 1000000000) for _ in range(13500))
    a09 = []
    for x in base09:
        a09.append(x)
        if len(a09) < 15000 and rng.random() < 0.12:
            a09.append(x)
    a09 = sorted(a09[:15000])
    write_case(out_dir, "09", a09)

    # 10: large high duplicates (n=25000, compact values)
    a10 = sorted(rng.randint(-9999, 9999) for _ in range(25000))
    write_case(out_dir, "10", a10)


if __name__ == "__main__":
    main()
