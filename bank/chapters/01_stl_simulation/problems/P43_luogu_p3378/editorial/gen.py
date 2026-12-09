import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n")
        f.write("\n".join(ops) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260143)
    INT_MAX = (1 << 31) - 1

    # 01: Luogu sample
    write_case(out_dir, "01", ["1 2", "1 5", "2", "3", "2"])

    # 02: duplicate minima deleted one by one
    write_case(out_dir, "02", [
        "1 5", "1 5", "1 5", "1 10", "2", "3", "2", "3", "2", "3", "2"
    ])

    # 03: ascending + descending
    ops03 = [f"1 {i}" for i in range(20, 0, -1)] + ["2", "3", "2"] + [f"1 {i}" for i in range(1, 21)] + ["2", "3", "2"]
    write_case(out_dir, "03", ops03)

    # 04: 32-bit int extremes
    write_case(out_dir, "04", [
        f"1 {INT_MAX}", "2", "1 1", "2", "3", "2", f"1 {INT_MAX - 1}", "2", "3", "2"
    ])

    # 05: drain and reuse
    ops05 = []
    for base in (1000, 50, 999999):
        for k in range(10):
            ops05.append(f"1 {base + (k * 7) % 10}")
        for _ in range(10):
            ops05.extend(["2", "3"])
    write_case(out_dir, "05", ops05)

    # 06: alternating size 1~2
    ops06 = ["1 500"]
    for i in range(1, 600):
        ops06.extend([f"1 {rng.randint(1, 1000)}", "2", "3", "2"])
    write_case(out_dir, "06", ops06)

    # 07: heap sort check (500 inserts then 500 query+pop)
    vals = [rng.randint(1, 100000) for _ in range(500)]
    ops07 = [f"1 {v}" for v in vals]
    for _ in range(500):
        ops07.extend(["2", "3"])
    write_case(out_dir, "07", ops07)

    # 08: large ascending/descending stress (n=15000)
    ops08 = []
    sz = 0
    for i in range(7500):
        ops08.append(f"1 {100000 - i}")
        sz += 1
        if i % 3 == 0:
            ops08.append("2")
        elif i % 3 == 1 and sz > 0:
            ops08.append("3")
            sz -= 1
    write_case(out_dir, "08", ops08)

    # 09: heavy duplicates (n=18000)
    ops09 = []
    sz = 0
    for _ in range(18000):
        if sz == 0 or rng.random() < 0.52:
            ops09.append(f"1 {rng.randint(1, 20)}")
            sz += 1
        elif rng.random() < 0.5:
            ops09.append("2")
        else:
            ops09.append("3")
            sz -= 1
    write_case(out_dir, "09", ops09)

    # 10: large random full int range (n=20000, <= 170 KB)
    ops10 = []
    sz = 0
    for _ in range(20000):
        if sz == 0 or rng.random() < 0.52:
            ops10.append(f"1 {rng.randint(1, INT_MAX)}")
            sz += 1
        elif rng.random() < 0.5:
            ops10.append("2")
        else:
            ops10.append("3")
            sz -= 1
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
