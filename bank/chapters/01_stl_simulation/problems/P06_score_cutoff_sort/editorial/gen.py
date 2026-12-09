import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, items: list[tuple[int, int]]) -> None:
    lines = [f"{len(items)} {m}"]
    lines.extend(f"{i} {s}" for i, s in items)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260106)

    # 01: classic sample (n=6, m=3)
    c01 = [(1000, 90), (3239, 88), (2390, 95), (7231, 84), (1005, 95), (1001, 88)]
    write_case(out_dir, "01", 3, c01)

    # 02: minimal boundary n=1, m=1
    write_case(out_dir, "02", 1, [(5001, 100)])

    # 03: odd m floor test (n=12, m=5 -> k=7)
    c03 = [
        (2012, 70), (2001, 99), (2005, 85), (2002, 85),
        (2009, 80), (2003, 92), (2007, 80), (2004, 80),
        (2011, 60), (2006, 95), (2008, 75), (2010, 88),
    ]
    write_case(out_dir, "03", 5, c03)

    # 04: all identical scores (n=50, m=10)
    ids04 = rng.sample(range(1000, 9999), 50)
    c04 = [(cid, 77) for cid in ids04]
    write_case(out_dir, "04", 10, c04)

    # 05: strictly distinct scores (n=80, m=30 -> k=45)
    ids05 = rng.sample(range(1000, 99999), 80)
    scores05 = rng.sample(range(0, 1001), 80)
    c05 = list(zip(ids05, scores05))
    write_case(out_dir, "05", 30, c05)

    # 06: massive tie right at cutoff (n=200, m=40 -> k=60, 120 people have score 80)
    ids06 = rng.sample(range(1000, 99999), 200)
    c06 = []
    for idx, cid in enumerate(ids06):
        if idx < 40:
            s = rng.randint(81, 100)
        elif idx < 160:
            s = 80
        else:
            s = rng.randint(0, 79)
        c06.append((cid, s))
    rng.shuffle(c06)
    write_case(out_dir, "06", 40, c06)

    # 07: k == n boundary & 0 scores (n=30, m=20 -> k=30)
    ids07 = rng.sample(range(1, 5000), 30)
    c07 = [(cid, 0 if idx < 8 else rng.randint(1, 100)) for idx, cid in enumerate(ids07)]
    rng.shuffle(c07)
    write_case(out_dir, "07", 20, c07)

    # 08: reverse-sorted scores & reverse IDs within ties (n=10000, m=4000 -> k=6000)
    c08 = []
    for i in range(10000):
        cid = 20000 - i
        score = i // 10
        c08.append((cid, score))
    write_case(out_dir, "08", 4000, c08)

    # 09: large dense ties (n=15000, m=6000 -> k=9000, scores in 0..100)
    ids09 = rng.sample(range(1, 500000), 15000)
    c09 = [(cid, rng.randint(0, 100)) for cid in ids09]
    write_case(out_dir, "09", 6000, c09)

    # 10: large stress test (n=18000, m=8001 -> k=12001, scores in 0..1000)
    ids10 = rng.sample(range(1, 1_000_000), 18000)
    c10 = [(cid, rng.randint(0, 1000)) for cid in ids10]
    write_case(out_dir, "10", 8001, c10)


if __name__ == "__main__":
    main()
