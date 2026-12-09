import os
import random
import sys


def write_case(out_dir: str, cid: str, rows: list[tuple[str, int, int, int]]) -> None:
    lines = [str(len(rows))]
    lines.extend(f"{name} {cn} {ma} {en}" for name, cn, ma, en in rows)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260138)

    # 01: Luogu sample
    write_case(out_dir, "01", [
        ("senpai", 114, 51, 4),
        ("lxl", 114, 10, 23),
        ("fusu", 114, 51, 4),
    ])

    # 02: all zeros hack case
    write_case(out_dir, "02", [
        ("zeroA", 0, 0, 0),
        ("zeroB", 0, 0, 0),
        ("zeroC", 0, 0, 0),
    ])

    # 03: n=1 with 150 150 150
    write_case(out_dir, "03", [("ace", 150, 150, 150)])

    # 04: ascending total scores, best at the very end
    write_case(out_dir, "04", [
        ("s1", 10, 20, 30),
        ("s2", 50, 50, 50),
        ("s3", 100, 80, 70),
        ("s4", 120, 120, 120),
        ("s5", 150, 149, 150),
    ])

    # 05: same total, different subject breakdown (earlier has lower Chinese & worse name)
    write_case(out_dir, "05", [
        ("zack", 0, 150, 150),
        ("alice", 150, 150, 0),
        ("bob", 100, 100, 100),
    ])

    # 06: all tied with reverse alphabetical names
    c06 = [(f"z{99 - i:02d}", 100, 100, 100) for i in range(50)]
    write_case(out_dir, "06", c06)

    # 07: peak in middle with ties after it
    c07 = []
    for i in range(200):
        if i in (80, 120, 180):
            c07.append((f"top{i}", 140, 145, 140))
        else:
            c07.append((f"u{i}", rng.randint(0, 140), rng.randint(0, 140), rng.randint(0, 140)))
    write_case(out_dir, "07", c07)

    # 08: n=3000 multiple peaks
    c08 = []
    for i in range(3000):
        if i in (777, 1500, 2999):
            c08.append((f"pk{i}", 150, 140, 145))
        else:
            c08.append((f"n{i}", rng.randint(0, 144), rng.randint(0, 144), rng.randint(0, 144)))
    write_case(out_dir, "08", c08)

    # 09: n=5000 dense high scores
    c09 = [(f"p{i}", rng.randint(135, 150), rng.randint(135, 150), rng.randint(135, 150)) for i in range(5000)]
    write_case(out_dir, "09", c09)

    # 10: n=7000 large random (<= 155 KB)
    c10 = [(f"s{i}", rng.randint(0, 150), rng.randint(0, 150), rng.randint(0, 150)) for i in range(7000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
