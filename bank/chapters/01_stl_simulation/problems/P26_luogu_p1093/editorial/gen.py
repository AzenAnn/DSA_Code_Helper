import os
import random
import sys


def write_case(out_dir: str, cid: str, rows: list[tuple[int, int, int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(rows)}\n")
        for cn, ma, en in rows:
            f.write(f"{cn} {ma} {en}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260126)

    # 01: n=6 distinct totals
    write_case(out_dir, "01", [
        (90, 67, 80),
        (87, 66, 91),
        (78, 89, 91),
        (88, 99, 77),
        (67, 89, 64),
        (78, 89, 98),
    ])

    # 02: n=8 ties on total & cn
    write_case(out_dir, "02", [
        (80, 89, 89),
        (88, 98, 78),
        (90, 67, 80),
        (87, 66, 91),
        (78, 89, 91),
        (88, 99, 77),
        (67, 89, 64),
        (78, 89, 98),
    ])

    # 03: all total=240, broken by cn
    write_case(out_dir, "03", [
        (70, 85, 85),
        (95, 70, 75),
        (80, 80, 80),
        (99, 70, 71),
        (88, 76, 76),
        (92, 74, 74),
        (60, 90, 90),
        (96, 72, 72),
        (85, 77, 78),
        (91, 74, 75),
    ])

    # 04: all total=270, all cn=90 -> broken strictly by id ascending
    c04 = [(90, 90 + (i % 10) - 5, 90 - (i % 10) + 5) for i in range(20)]
    write_case(out_dir, "04", c04)

    # 05: extremes 0 and 100
    write_case(out_dir, "05", [
        (0, 0, 0),
        (100, 100, 100),
        (0, 100, 100),
        (100, 0, 100),
        (100, 100, 0),
        (100, 100, 100),
        (0, 0, 0),
        (50, 50, 50),
    ])

    # 06: ascending input so top 5 are at the very end
    c06 = [(i, i, i) for i in range(1, 51)]
    write_case(out_dir, "06", c06)

    # 07: tight tie at 5th place
    c07 = [
        (100, 95, 95),
        (98, 96, 96),
        (95, 95, 95),
        (94, 95, 95),
    ]
    # 10 students all with total=270, varying cn and math/eng
    for cn in [88, 90, 92, 92, 91, 92, 85, 90, 93, 93]:
        rem = 270 - cn
        ma = rem // 2
        en = rem - ma
        c07.append((cn, ma, en))
    write_case(out_dir, "07", c07)

    # 08: n=100 random
    write_case(out_dir, "08", [(rng.randint(0, 100), rng.randint(0, 100), rng.randint(0, 100)) for _ in range(100)])

    # 09: n=200 high tie density
    c09 = []
    for _ in range(200):
        tot = rng.randint(240, 260)
        cn = rng.randint(max(60, tot - 200), min(100, tot))
        rem = tot - cn
        ma = rng.randint(max(0, rem - 100), min(100, rem))
        en = rem - ma
        c09.append((cn, ma, en))
    write_case(out_dir, "09", c09)

    # 10: n=300 max constraint
    write_case(out_dir, "10", [(rng.randint(0, 100), rng.randint(0, 100), rng.randint(0, 100)) for _ in range(300)])


if __name__ == "__main__":
    main()
