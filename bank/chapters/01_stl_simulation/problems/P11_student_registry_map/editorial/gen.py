import os
import random
import sys


def write_case(out_dir: str, cid: str, lines: list[str]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(lines)}\n")
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260111)

    # 01: basic CRUD
    write_case(out_dir, "01", [
        "1 lxl 10",
        "2 lxl",
        "3 lxl",
        "2 lxl",
        "4",
    ])

    # 02: update existing does not increase size
    write_case(out_dir, "02", [
        "1 Alice 80",
        "1 Bob 90",
        "4",
        "1 Alice 100",
        "2 Alice",
        "4",
        "1 Bob 95",
        "2 Bob",
        "4",
    ])

    # 03: score = 0 and querying nonexistent must NOT insert dirty entries
    write_case(out_dir, "03", [
        "2 ghost1",
        "2 ghost2",
        "4",
        "1 zeroStu 0",
        "2 zeroStu",
        "4",
        "2 ghost3",
        "4",
        "3 zeroStu",
        "2 zeroStu",
        "4",
    ])

    # 04: case sensitivity & alphanumeric names
    write_case(out_dir, "04", [
        "1 tom 60",
        "1 Tom 70",
        "1 TOM 80",
        "1 tom123 90",
        "4",
        "2 tom",
        "2 Tom",
        "2 TOM",
        "2 tOm",
        "3 Tom",
        "4",
        "2 tom",
        "2 Tom",
    ])

    # 05: repeated delete, empty delete, delete then re-insert
    write_case(out_dir, "05", [
        "4",
        "3 nobody",
        "1 stuA 50",
        "3 stuA",
        "3 stuA",
        "2 stuA",
        "4",
        "1 stuA 99",
        "2 stuA",
        "4",
    ])

    # 06: extreme scores (0, 10^9) and 20-char names
    name20a = "ABCDEFGHIJ0123456789"
    name20b = "abcdefghij0123456789"
    write_case(out_dir, "06", [
        f"1 {name20a} 1000000000",
        f"1 {name20b} 0",
        f"2 {name20a}",
        f"2 {name20b}",
        "4",
        f"1 {name20a} 999999999",
        f"2 {name20a}",
        f"3 {name20b}",
        "4",
    ])

    # 07: medium random n = 2000
    pool07 = [f"stu{i}" for i in range(400)]
    c07 = []
    for _ in range(2000):
        r = rng.random()
        if r < 0.40:
            c07.append(f"1 {rng.choice(pool07)} {rng.randint(0, 1000)}")
        elif r < 0.70:
            c07.append(f"2 {rng.choice(pool07)}")
        elif r < 0.90:
            c07.append(f"3 {rng.choice(pool07)}")
        else:
            c07.append("4")
    write_case(out_dir, "07", c07)

    # 08: many queries on non-existent keys followed by op 4, n = 6000
    c08 = []
    for i in range(1000):
        c08.append(f"1 valid{i} {i % 10}")  # includes score=0
    for i in range(4500):
        if i % 3 == 0:
            c08.append(f"2 miss{i}")
        elif i % 3 == 1:
            c08.append(f"2 valid{i % 1000}")
        else:
            c08.append("4")
    for i in range(500):
        c08.append(f"3 valid{i}")
    write_case(out_dir, "08", c08)

    # 09: heavy overwrites and alternating deletes, n = 10000
    pool09 = [f"U{i}" for i in range(500)]
    c09 = []
    for i in range(10000):
        mod = i % 5
        if mod in (0, 1):
            c09.append(f"1 {rng.choice(pool09)} {rng.randint(0, 1000000000)}")
        elif mod == 2:
            c09.append(f"2 {rng.choice(pool09)}")
        elif mod == 3:
            c09.append(f"3 {rng.choice(pool09)}")
        else:
            c09.append("4")
    write_case(out_dir, "09", c09)

    # 10: large stress test n = 15000 (keeps .in and .out <= 220 KB)
    pool10 = [f"s{i}" for i in range(4000)]
    c10 = []
    for i in range(15000):
        r = rng.random()
        if r < 0.45:
            c10.append(f"1 {rng.choice(pool10)} {rng.randint(0, 1000000000)}")
        elif r < 0.72:
            c10.append(f"2 {rng.choice(pool10)}")
        elif r < 0.90:
            c10.append(f"3 {rng.choice(pool10)}")
        else:
            c10.append("4")
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
