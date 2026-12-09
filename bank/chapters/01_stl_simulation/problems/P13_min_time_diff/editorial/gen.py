import os
import random
import sys


def fmt(m: int) -> str:
    return f"{m // 60:02d}:{m % 60:02d}"


def write_case(out_dir: str, cid: str, times: list[str]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(times)}\n")
        f.write("\n".join(times) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260113)

    # 01: classic wrap-around 23:59 and 00:00
    write_case(out_dir, "01", ["23:59", "00:00", "12:30"])

    # 02: maximum possible answer 720 (exact opposite on 24h clock)
    write_case(out_dir, "02", ["12:00", "00:00"])

    # 03: duplicate timestamps -> 0
    write_case(out_dir, "03", ["05:31", "22:08", "00:35", "05:31", "14:15"])

    # 04: non-zero wrap-around is strictly smaller than any linear adjacent diff
    # 23:40 -> 00:15 is 35 min; 00:15 -> 01:00 is 45 min; 12:00 -> 23:40 etc.
    write_case(out_dir, "04", ["01:00", "23:40", "12:00", "00:15", "06:30", "18:20"])

    # 05: minimum diff in the middle of unsorted timestamps
    write_case(out_dir, "05", ["23:10", "03:45", "15:22", "08:00", "15:19", "19:59", "00:10"])

    # 06: evenly spaced every 45 minutes (32 timestamps -> min diff 45)
    c06 = [fmt(i * 45) for i in range(32)]
    rng.shuffle(c06)
    write_case(out_dir, "06", c06)

    # 07: medium n = 500 distinct random timestamps (no duplicate)
    mins07 = rng.sample(range(1440), 500)
    write_case(out_dir, "07", [fmt(m) for m in mins07])

    # 08: all 1440 distinct minutes of a day shuffled -> answer 1
    mins08 = list(range(1440))
    rng.shuffle(mins08)
    write_case(out_dir, "08", [fmt(m) for m in mins08])

    # 09: exact pigeonhole boundary n = 1441 -> guaranteed duplicate -> 0
    mins09 = list(range(1440)) + [777]
    rng.shuffle(mins09)
    write_case(out_dir, "09", [fmt(m) for m in mins09])

    # 10: large scale n = 40000 (file size ~240 KB <= 250 KB)
    c10 = [fmt(rng.randint(0, 1439)) for _ in range(40000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
