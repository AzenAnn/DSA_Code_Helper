import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n" + "\n".join(ops) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260508)

    # 01: basic
    write_case(out_dir, "01", [
        "FIND 10",
        "CHANGE 2 10",
        "CHANGE 1 10",
        "CHANGE 3 10",
        "CHANGE 5 10",
        "FIND 10",
        "CHANGE 1 20",
        "FIND 10",
        "FIND 20",
    ])

    # 02: completely overwritten -> -1
    write_case(out_dir, "02", [
        "CHANGE 5 7",
        "CHANGE 2 7",
        "FIND 7",
        "CHANGE 2 8",
        "FIND 7",
        "CHANGE 5 9",
        "FIND 7",
        "FIND 8",
        "FIND 9",
    ])

    # 03: idempotent overwrite with same value
    write_case(out_dir, "03", [
        "CHANGE 10 42",
        "CHANGE 10 42",
        "CHANGE 10 42",
        "FIND 42",
        "CHANGE 5 42",
        "CHANGE 5 42",
        "FIND 42",
        "CHANGE 5 99",
        "FIND 42",
    ])

    # 04: 10^9 indices & numbers
    write_case(out_dir, "04", [
        "CHANGE 1000000000 1000000000",
        "CHANGE 999999999 1000000000",
        "FIND 1000000000",
        "CHANGE 999999999 1",
        "FIND 1000000000",
        "FIND 1",
        "CHANGE 1 1000000000",
        "FIND 1000000000",
    ])

    # 05: ping-pong overwrite on index 1
    ops5 = []
    for i in range(40):
        ops5.append(f"CHANGE 1 {100 if i % 2 == 0 else 200}")
        ops5.append("FIND 100")
        ops5.append("FIND 200")
    write_case(out_dir, "05", ops5)

    # 06: empty queries
    ops6 = [f"FIND {i}" for i in range(1, 30)]
    ops6.append("CHANGE 100 15")
    ops6.extend([f"FIND {i}" for i in range(1, 30)])
    write_case(out_dir, "06", ops6)

    # 07: peel smallest index one by one
    ops7 = [f"CHANGE {i} 77" for i in range(50, 0, -1)]
    for i in range(1, 51):
        ops7.append("FIND 77")
        ops7.append(f"CHANGE {i} {77 + i}")
    ops7.append("FIND 77")
    write_case(out_dir, "07", ops7)

    # 08: medium q=2000
    ops8 = []
    for _ in range(2000):
        if rng.random() < 0.65:
            ops8.append(f"CHANGE {rng.randint(1, 300)} {rng.randint(1, 40)}")
        else:
            ops8.append(f"FIND {rng.randint(1, 45)}")
    write_case(out_dir, "08", ops8)

    # 09: hot number overwrite + find q=6000
    ops9 = []
    for i in range(1, 2001):
        ops9.append(f"CHANGE {i} 1")
    for i in range(1, 2001):
        ops9.append(f"CHANGE {i} {2 + (i % 5)}")
        ops9.append("FIND 1")
    write_case(out_dir, "09", ops9)

    # 10: stress q=9000 (~155KB)
    ops10 = []
    for _ in range(9000):
        if rng.random() < 0.6:
            ops10.append(f"CHANGE {rng.randint(1, 2000)} {rng.randint(1, 200)}")
        else:
            ops10.append(f"FIND {rng.randint(1, 220)}")
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
