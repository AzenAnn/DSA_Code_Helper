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
            cn, ma, en = 90, 90, 90  # total 270, cn 90
        elif idx < 8:
            cn, ma, en = 85, 95, 90  # total 270, cn 85
        else:
            cn, ma, en = 80, 80, 80  # total 240, cn 80
        c04.append((sid, f"Stu_{idx}", cn, ma, en))
    write_case(out_dir, "04", 10, c04)

    # 05: large scale n = 100000, k = 3000
    c05 = []
    for i in range(100_000):
        sid = f"{i:06d}"
        name = f"U{i % 997}"
        cn = rng.randint(0, 100)
        ma = rng.randint(0, 100)
        en = rng.randint(0, 100)
        c05.append((sid, name, cn, ma, en))
    rng.shuffle(c05)
    write_case(out_dir, "05", 3000, c05)


if __name__ == "__main__":
    main()
