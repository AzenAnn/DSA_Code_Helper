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
    rng = random.Random(20260141)

    # 01: Luogu sample
    write_case(out_dir, "01", [
        "1 2", "1 23", "3", "4", "2", "3", "2", "4", "2", "3", "1 4", "1 5", "3"
    ])

    # 02: initial empty errors then recover
    write_case(out_dir, "02", [
        "2", "3", "4", "2", "3", "1 100", "3", "4", "2", "2", "3", "1 200", "3"
    ])

    # 03: strict FIFO check
    ops03 = [f"1 {i}" for i in range(1, 501)]
    ops03.append("4")
    for _ in range(500):
        ops03.extend(["3", "2"])
    ops03.extend(["4", "3", "2"])
    write_case(out_dir, "03", ops03)

    # 04: 0/1 oscillation
    ops04 = []
    for i in range(1, 501):
        ops04.extend([f"1 {i}", "3", "4", "2", "3", "2"])
    write_case(out_dir, "04", ops04)

    # 05: value bounds 1 and 10^6 with duplicates
    write_case(out_dir, "05", [
        "1 1", "1 1000000", "1 1", "1 1000000", "4",
        "3", "2", "3", "2", "3", "2", "3", "2", "4", "3"
    ])

    # 06: fill, drain completely, repeat 5 rounds
    ops06 = []
    for r in range(5):
        for i in range(1, 301):
            ops06.append(f"1 {r * 1000 + i}")
        ops06.append("4")
        for _ in range(305):
            ops06.extend(["3", "2"])
    write_case(out_dir, "06", ops06)

    # 07: error-heavy (keep <= 5000 ops so .out <= 90 KB)
    ops07 = []
    for i in range(4000):
        c = i % 8
        if c == 0:
            ops07.append(f"1 {rng.randint(1, 1000000)}")
        elif c in (1, 2, 3):
            ops07.append("2")
        elif c in (4, 5, 6):
            ops07.append("3")
        else:
            ops07.append("4")
    write_case(out_dir, "07", ops07)

    # 08: n=12000 random
    ops08 = []
    for _ in range(12000):
        r = rng.random()
        if r < 0.48:
            ops08.append(f"1 {rng.randint(1, 1000000)}")
        elif r < 0.72:
            ops08.append("2")
        elif r < 0.88:
            ops08.append("3")
        else:
            ops08.append("4")
    write_case(out_dir, "08", ops08)

    # 09: wave push/pop n=16000
    ops09 = []
    for wave in range(8):
        for i in range(1000):
            ops09.append(f"1 {rng.randint(1, 1000000)}")
        for i in range(1000):
            if i % 3 == 0:
                ops09.append("3")
            elif i % 5 == 0:
                ops09.append("4")
            else:
                ops09.append("2")
    write_case(out_dir, "09", ops09)

    # 10: n=20000 balanced random (input & output both <= 160 KB)
    ops10 = []
    for _ in range(20000):
        r = rng.random()
        if r < 0.50:
            ops10.append(f"1 {rng.randint(1, 1000000)}")
        elif r < 0.78:
            ops10.append("2")
        elif r < 0.90:
            ops10.append("3")
        else:
            ops10.append("4")
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
