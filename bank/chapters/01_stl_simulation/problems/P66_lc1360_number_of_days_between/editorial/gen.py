import datetime
import os
import random
import sys


def write_case(out_dir: str, cid: str, pairs: list[tuple[str, str]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(pairs)}\n")
        for a, b in pairs:
            f.write(f"{a} {b}\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260507)

    # 01: basic
    write_case(out_dir, "01", [
        ("2019-06-29", "2019-06-30"),
        ("2020-01-15", "2019-12-31"),
    ])

    # 02: identical dates
    write_case(out_dir, "02", [
        ("1900-01-01", "1900-01-01"),
        ("2000-02-29", "2000-02-29"),
        ("2100-12-31", "2100-12-31"),
    ])

    # 03: crossing Feb 28/29
    write_case(out_dir, "03", [
        ("2019-02-28", "2019-03-01"),
        ("2020-02-28", "2020-03-01"),
        ("2020-02-29", "2024-02-29"),
        ("2023-03-01", "2024-03-01"),
    ])

    # 04: crossing century non-leap 1900 & 2100
    write_case(out_dir, "04", [
        ("1900-02-28", "1900-03-01"),
        ("1900-01-01", "1901-01-01"),
        ("2100-02-28", "2100-03-01"),
        ("2100-01-01", "2100-12-31"),
        ("2099-12-31", "2100-03-01"),
    ])

    # 05: crossing century leap 2000
    write_case(out_dir, "05", [
        ("2000-02-28", "2000-03-01"),
        ("2000-01-01", "2001-01-01"),
        ("1999-12-31", "2000-03-01"),
        ("1996-02-29", "2004-02-29"),
    ])

    # 06: max span both directions
    write_case(out_dir, "06", [
        ("1900-01-01", "2100-12-31"),
        ("2100-12-31", "1900-01-01"),
        ("1971-01-01", "2100-12-31"),
    ])

    # 07: symmetry checks
    raw7 = [
        ("1990-05-12", "2025-11-03"),
        ("2000-02-29", "2001-02-28"),
        ("1984-01-01", "1984-12-31"),
        ("2096-02-29", "2100-03-01"),
    ]
    c07 = []
    for a, b in raw7:
        c07.append((a, b))
        c07.append((b, a))
    write_case(out_dir, "07", c07)

    start = datetime.date(1900, 1, 1)
    span = (datetime.date(2100, 12, 31) - start).days

    def rdate() -> str:
        return (start + datetime.timedelta(days=rng.randint(0, span))).strftime("%Y-%m-%d")

    # 08: medium T=500
    write_case(out_dir, "08", [(rdate(), rdate()) for _ in range(500)])

    # 09: century boundary focus T=2000
    anchors = [
        "1900-01-01", "1900-02-28", "1900-03-01", "1900-12-31",
        "1999-12-31", "2000-02-28", "2000-02-29", "2000-03-01",
        "2099-12-31", "2100-02-28", "2100-03-01", "2100-12-31",
    ]
    c09 = []
    for _ in range(2000):
        a = rng.choice(anchors) if rng.random() < 0.5 else rdate()
        b = rng.choice(anchors) if rng.random() < 0.5 else rdate()
        c09.append((a, b))
    write_case(out_dir, "09", c09)

    # 10: stress T=5000 (~110KB)
    write_case(out_dir, "10", [(rdate(), rdate()) for _ in range(5000)])


if __name__ == "__main__":
    main()
