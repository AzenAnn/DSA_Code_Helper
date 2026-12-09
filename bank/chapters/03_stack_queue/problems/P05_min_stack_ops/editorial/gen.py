import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    content = f"{len(ops)}\n" + "\n".join(ops) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260305)

    # Case 01: basic sample
    write_case(out_dir, "01", [
        "MIN",
        "PUSH 5",
        "PUSH 3",
        "PUSH 3",
        "MIN",
        "POP",
        "MIN",
        "POP",
        "TOP",
        "POP",
        "TOP",
        "MIN",
    ])

    # Case 02: empty stack operations
    write_case(out_dir, "02", [
        "POP",
        "TOP",
        "MIN",
        "POP",
        "POP",
        "PUSH 42",
        "TOP",
        "MIN",
        "POP",
        "POP",
        "TOP",
        "MIN",
        "PUSH -1",
        "MIN",
        "POP",
        "TOP",
    ])

    # Case 03: duplicate minimums
    c3 = ["PUSH 10", "PUSH 2", "PUSH 2", "PUSH 5", "PUSH 2", "MIN", "TOP"]
    for _ in range(5):
        c3.extend(["POP", "MIN", "TOP"])
    c3.extend(["PUSH 0", "PUSH 0", "PUSH 0", "MIN", "POP", "MIN", "POP", "MIN", "POP", "MIN"])
    write_case(out_dir, "03", c3)

    # Case 04: strictly decreasing then pop all
    c4 = []
    for x in range(500, 0, -1):
        c4.append(f"PUSH {x}")
        if x % 5 == 0:
            c4.append("MIN")
    for i in range(505):
        c4.append("POP")
        if i % 5 == 0:
            c4.extend(["TOP", "MIN"])
    write_case(out_dir, "04", c4)

    # Case 05: strictly increasing then pop all
    c5 = []
    for x in range(-250, 250):
        c5.append(f"PUSH {x}")
        if x % 7 == 0:
            c5.extend(["TOP", "MIN"])
    for i in range(505):
        c5.append("POP")
        if i % 7 == 0:
            c5.extend(["TOP", "MIN"])
    write_case(out_dir, "05", c5)

    # Case 06: extreme 32-bit values
    vals = [10**9, -(10**9), 0, -(10**9), 10**9, -999999999, 999999999, -(10**9)]
    c6 = []
    for v in vals:
        c6.extend([f"PUSH {v}", "TOP", "MIN"])
    for _ in range(len(vals) + 2):
        c6.extend(["POP", "TOP", "MIN"])
    write_case(out_dir, "06", c6)

    # Case 07: alternating around empty boundary
    c7 = []
    for i in range(1000):
        v = rng.randint(-100, 100)
        c7.append(f"PUSH {v}")
        c7.append("MIN")
        c7.append("POP")
        if i % 3 == 0:
            c7.append("POP")
            c7.append("MIN")
            c7.append("TOP")
    write_case(out_dir, "07", c7)

    # Case 08: random medium (Q = 2000)
    c8 = []
    for _ in range(2000):
        r = rng.random()
        if r < 0.45:
            c8.append(f"PUSH {rng.randint(-10**6, 10**6)}")
        elif r < 0.70:
            c8.append("POP")
        elif r < 0.85:
            c8.append("TOP")
        else:
            c8.append("MIN")
    write_case(out_dir, "08", c8)

    # Case 09: dense queries & duplicate mins (Q = 8000)
    c9 = []
    pool = [-1000, -500, -500, 0, 10, 500, 1000]
    for _ in range(8000):
        r = rng.random()
        if r < 0.42:
            c9.append(f"PUSH {rng.choice(pool)}")
        elif r < 0.65:
            c9.append("POP")
        elif r < 0.80:
            c9.append("TOP")
        else:
            c9.append("MIN")
    write_case(out_dir, "09", c9)

    # Case 10: large stress test (Q = 15000, < 200 KB)
    c10 = []
    for i in range(5000):
        c10.append(f"PUSH {5000 - i}")
    for _ in range(2500):
        c10.append("MIN")
        c10.append("POP")
    for _ in range(5000):
        r = rng.random()
        if r < 0.45:
            c10.append(f"PUSH {rng.randint(-10**9, 10**9)}")
        elif r < 0.72:
            c10.append("POP")
        elif r < 0.86:
            c10.append("TOP")
        else:
            c10.append("MIN")
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
