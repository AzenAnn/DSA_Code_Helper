import datetime
import os
import random
import sys


def write_case(out_dir: str, cid: str, dates: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(dates)}\n" + "\n".join(dates) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260506)

    # 01: basic
    write_case(out_dir, "01", ["2019-01-09", "2019-02-10", "2019-03-01"])

    # 02: normal leap year
    write_case(out_dir, "02", ["2020-02-28", "2020-02-29", "2020-03-01", "2024-12-31"])

    # 03: century non-leap 1900 & 2100
    write_case(out_dir, "03", ["1900-02-28", "1900-03-01", "1900-12-31", "2100-02-28", "2100-03-01", "2100-12-31"])

    # 04: 400-multiple century leap 2000
    write_case(out_dir, "04", ["2000-01-01", "2000-02-28", "2000-02-29", "2000-03-01", "2000-12-31"])

    # 05: first & last days
    write_case(out_dir, "05", ["1900-01-01", "1999-12-31", "2004-01-01", "2004-12-31", "2099-12-31"])

    # 06: all 12 month ends in 2023 (common) and 2024 (leap)
    c06 = []
    for y in (2023, 2024):
        for m in range(1, 13):
            nxt = datetime.date(y + 1, 1, 1) if m == 12 else datetime.date(y, m + 1, 1)
            last = nxt - datetime.timedelta(days=1)
            c06.append(last.strftime("%Y-%m-%d"))
    write_case(out_dir, "06", c06)

    # 07: Jan & Feb in leap years
    c07 = [
        "2000-01-31", "2000-02-01", "2000-02-15", "2000-02-29",
        "2024-01-01", "2024-01-15", "2024-02-01", "2024-02-28", "2024-02-29",
    ]
    write_case(out_dir, "07", c07)

    # 08: full 365 days of 2023
    d0 = datetime.date(2023, 1, 1)
    write_case(out_dir, "08", [(d0 + datetime.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(365)])

    # 09: full 366 days of 2024
    d1 = datetime.date(2024, 1, 1)
    write_case(out_dir, "09", [(d1 + datetime.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(366)])

    # 10: stress T=10000 random dates 1900..2100 (~110KB)
    start = datetime.date(1900, 1, 1)
    span = (datetime.date(2100, 12, 31) - start).days
    c10 = [(start + datetime.timedelta(days=rng.randint(0, span))).strftime("%Y-%m-%d") for _ in range(10000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
