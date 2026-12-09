import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, rows: list[tuple[str, str, int, int, int]]) -> None:
    lines = [f"{len(rows)} {k}"]
    lines.extend(f"{sid} {name} {cn} {ma} {en}" for sid, name, cn, ma, en in rows)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260101)

    # 01: basic multi-key
    c01 = [
        ("202401", "Zhang", 90, 95, 92),
        ("202402", "Li", 88, 99, 90),
        ("202403", "Wang", 95, 85, 97),
        ("202404", "Zhao", 80, 80, 80),
        ("202405", "Sun", 95, 90, 92),
        ("202406", "Zhou", 70, 75, 85),
    ]
    write_case(out_dir, "01", 3, c01)

    # 02: leading zeros + tie extension across K
    c02 = [
        ("00102", "Alice", 90, 95, 95),
        ("00101", "Bob", 95, 90, 95),
        ("00105", "Carol", 85, 100, 95),
        ("00103", "Dave", 90, 90, 90),
        ("00104", "Eve", 98, 96, 96),
        ("00099", "Frank", 95, 95, 90),
        ("00008", "Grace", 90, 90, 90),
    ]
    write_case(out_dir, "02", 3, c02)

    # 03: all equal total scores, K=1 -> all share rank 1
    c03 = [
        ("0010", "S10", 80, 80, 80),
        ("0002", "S02", 80, 70, 90),
        ("0001", "S01", 80, 90, 70),
        ("0009", "S09", 90, 75, 75),
        ("0003", "S03", 70, 85, 85),
    ]
    write_case(out_dir, "03", 1, c03)

    # 04: thorough 3-key tie breaking with string vs int ID difference ("10" < "2")
    c04 = []
    ids = ["2", "10", "010", "02", "100", "001", "11", "3", "20", "03", "002", "19"]
    for idx, sid in enumerate(ids):
        if idx < 4:
            cn, ma, en = 90, 90, 90
        elif idx < 8:
            cn, ma, en = 85, 95, 90
        else:
            cn, ma, en = 80, 80, 80
        c04.append((sid, f"Stu_{idx}", cn, ma, en))
    write_case(out_dir, "04", 10, c04)

    # 05: n=1 single student boundary
    write_case(out_dir, "05", 1, [("000000", "OnlyOne", 0, 0, 0)])

    # 06: K=n full output with jumping ranks (1, 1, 3, 4, 4, 4, 7) + extremes 0 & 100
    c06 = [
        ("A100", "Top1", 100, 100, 100),
        ("A099", "Top2", 100, 100, 100),
        ("B001", "Mid1", 90, 80, 70),
        ("C003", "Tie3", 50, 50, 50),
        ("C001", "Tie1", 60, 40, 50),
        ("C002", "Tie2", 40, 60, 50),
        ("Z999", "Zero", 0, 0, 0),
    ]
    write_case(out_dir, "06", len(c06), c06)

    # 07: identical total and Chinese score -> purely ID lexicographical tie-break
    c07 = []
    id_list = ["9", "80", "080", "0080", "100", "10", "01", "1", "A1", "a1", "09", "8"]
    for idx, sid in enumerate(id_list):
        c07.append((sid, f"N{idx}", 88, 70 + (idx % 5), 82 - (idx % 5)))
    write_case(out_dir, "07", 7, c07)

    # 08: reversed order & repeated score buckets (n=4000, K=1500)
    c08 = []
    for i in range(4000):
        bucket = i // 100  # ascending total -> reverse of desired order
        cn = 40 + (bucket % 50)
        ma = 30 + (bucket % 40)
        en = 20 + (bucket % 30)
        c08.append((f"{99999 - i:05d}", f"R{i % 200}", cn, ma, en))
    write_case(out_dir, "08", 1500, c08)

    # 09: high tie density right at K boundary (n=8000, K=2000)
    c09 = []
    for i in range(8000):
        sid = f"S{i:05d}"
        name = f"P{i % 500}"
        if i < 1500:
            cn, ma, en = 95, 95, 95
        elif i < 2500:
            # 1000 students tied right across K=2000!
            cn = rng.randint(60, 100)
            rem = 240 - cn
            ma = min(100, rem // 2)
            en = rem - ma
        else:
            cn = rng.randint(0, 70)
            ma = rng.randint(0, 70)
            en = rng.randint(0, 70)
        c09.append((sid, name, cn, ma, en))
    rng.shuffle(c09)
    write_case(out_dir, "09", 2000, c09)

    # 10: large scale n = 10000, k = 3000 (compact <= 230KB)
    c10 = []
    for i in range(10000):
        sid = f"{i:05d}"
        name = f"U{i % 997}"
        cn = rng.randint(0, 100)
        ma = rng.randint(0, 100)
        en = rng.randint(0, 100)
        c10.append((sid, name, cn, ma, en))
    rng.shuffle(c10)
    write_case(out_dir, "10", 3000, c10)


if __name__ == "__main__":
    main()
