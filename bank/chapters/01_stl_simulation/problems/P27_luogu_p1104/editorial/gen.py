import os
import random
import sys


def write_case(out_dir: str, cid: str, rows: list[tuple[str, int, int, int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(rows)}\n")
        for name, y, m, d in rows:
            f.write(f"{name} {y} {m} {d}\n")


def days_in_month(y: int, m: int) -> int:
    if m in (1, 3, 5, 7, 8, 10, 12):
        return 31
    if m in (4, 6, 9, 11):
        return 30
    return 29 if (y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)) else 28


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260127)

    # 01
    write_case(out_dir, "01", [
        ("Yangchu", 1992, 4, 23),
        ("Qiujingya", 1993, 10, 13),
        ("Luowen", 1991, 8, 1),
    ])

    # 02
    write_case(out_dir, "02", [
        ("Alice", 2000, 5, 1),
        ("Bob", 2000, 5, 1),
        ("Carol", 1999, 12, 31),
        ("Dave", 2000, 5, 1),
    ])

    # 03: single & extreme years
    write_case(out_dir, "03", [("Solo", 1960, 1, 1)])

    # 04: same year, months 1..12 shuffled (tests numeric vs string compare)
    months = list(range(1, 13))
    rng.shuffle(months)
    write_case(out_dir, "04", [(f"M{m:02d}", 2005, m, 15) for m in months])

    # 05: same year & month, days 1..31 shuffled
    days = list(range(1, 32))
    rng.shuffle(days)
    write_case(out_dir, "05", [(f"Day{d}", 2008, 7, d) for d in days])

    # 06: all identical birthday -> exact reverse order
    write_case(out_dir, "06", [(f"Twin{i:02d}", 2000, 2, 29) for i in range(1, 21)])

    # 07: leap year boundaries
    write_case(out_dir, "07", [
        ("Mar1", 2004, 3, 1),
        ("Feb29a", 2004, 2, 29),
        ("Feb28", 2004, 2, 28),
        ("Feb29b", 2004, 2, 29),
        ("Oldest", 1960, 1, 1),
        ("Youngest", 2020, 12, 31),
        ("Y2000Feb29", 2000, 2, 29),
    ])

    # 08: n=40 interleaved twins
    dates8 = [(rng.randint(1995, 2005), rng.randint(1, 12), rng.randint(1, 28)) for _ in range(15)]
    c08 = []
    for i in range(40):
        y, m, d = rng.choice(dates8)
        c08.append((f"Stu{i:03d}", y, m, d))
    write_case(out_dir, "08", c08)

    # 09: n=75 high tie density
    dates9 = [(2002, rng.randint(1, 3), rng.randint(1, 5)) for _ in range(10)]
    c09 = []
    for i in range(75):
        if i % 3 == 0:
            y, m, d = rng.choice(dates9)
        else:
            y = rng.randint(1998, 2005)
            m = rng.randint(1, 12)
            d = rng.randint(1, days_in_month(y, m))
        c09.append((f"User_{i:02d}", y, m, d))
    write_case(out_dir, "09", c09)

    # 10: n=100 max constraint
    c10 = []
    hot_dates = [(2000, 1, 1), (2001, 10, 1), (1999, 12, 31), (2020, 2, 29)]
    for i in range(100):
        if rng.random() < 0.25:
            y, m, d = rng.choice(hot_dates)
        else:
            y = rng.randint(1960, 2020)
            m = rng.randint(1, 12)
            d = rng.randint(1, days_in_month(y, m))
        c10.append((f"Member{i:03d}", y, m, d))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
