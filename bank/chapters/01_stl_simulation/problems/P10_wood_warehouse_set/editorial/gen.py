import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[tuple[int, int]]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    lines = [str(len(ops))]
    lines.extend(f"{op} {val}" for op, val in ops)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260110)

    # 01: basic sample + tie breaking
    write_case(out_dir, "01", [
        (1, 1), (1, 5), (1, 3),
        (2, 3), (2, 3), (2, 3), (2, 3),
    ])

    # 02: duplicate insert -> Already Exist, delete then re-insert succeeds
    write_case(out_dir, "02", [
        (1, 10), (1, 10), (1, 20), (1, 20),
        (2, 10), (1, 10), (1, 10),
        (2, 15), (2, 15), (2, 15),
    ])

    # 03: boundary queries (< min and > max)
    write_case(out_dir, "03", [
        (1, 100), (1, 200), (1, 300),
        (2, 1),       # < min -> 100
        (2, 999999),  # > max -> 300
        (2, 50),      # < min -> 200
        (2, 200),     # Empty
    ])

    # 04: exact match, slightly left, slightly right, exact tie
    write_case(out_dir, "04", [
        (1, 10), (1, 20), (1, 30), (1, 40), (1, 50),
        (2, 24),  # dist to 20 is 4, to 30 is 6 -> 20
        (2, 36),  # dist to 30 is 6, to 40 is 4 -> 40
        (2, 30),  # exact -> 30
        (2, 30),  # remaining {10, 50}, dist 20 vs 20 -> tie -> 10
        (2, 30),  # remaining {50} -> 50
    ])

    # 05: repeated empty queries and refill cycles
    c05: list[tuple[int, int]] = [(2, 5), (2, 100)]
    for cycle in range(20):
        base = cycle * 10 + 1
        c05.append((1, base))
        c05.append((1, base + 4))
        c05.append((2, base + 2))  # tie -> base
        c05.append((2, base + 2))  # base + 4
        c05.append((2, base + 2))  # Empty
    write_case(out_dir, "05", c05)

    # 06: 10^9 extreme values & tie-breaking at 500_000_000
    write_case(out_dir, "06", [
        (1, 1),
        (1, 1_000_000_000),
        (1, 500_000_000),
        (1, 500_000_001),
        (2, 500_000_000),  # exact 500_000_000
        (2, 250_000_001),  # dist to 1 is 250_000_000, dist to 500_000_001 is 250_000_000 -> tie -> 1
        (2, 750_000_001),  # dist to 500_000_001 is 250_000_000, to 1e9 is 249_999_999 -> 1_000_000_000
        (2, 1),            # 500_000_001
        (2, 1_000_000_000),  # Empty
    ])

    # 07: medium random m = 3000
    c07 = []
    for _ in range(3000):
        op = 1 if rng.random() < 0.55 else 2
        val = rng.randint(1, 2000)
        c07.append((op, val))
    write_case(out_dir, "07", c07)

    # 08: high collision dense domain m = 10000
    c08 = []
    for _ in range(10000):
        op = 1 if rng.random() < 0.6 else 2
        val = rng.randint(1, 200)
        c08.append((op, val))
    write_case(out_dir, "08", c08)

    # 09: large value range [1, 10^9], m = 18000 (keeps file <= 220 KB)
    c09 = []
    for i in range(18000):
        op = 1 if (i < 3000 or rng.random() < 0.52) else 2
        val = rng.randint(1, 1_000_000_000)
        c09.append((op, val))
    write_case(out_dir, "09", c09)

    # 10: stress test m = 28000 with range [1, 50000] (keeps file <= 230 KB)
    c10 = []
    for i in range(28000):
        op = 1 if (i < 5000 or rng.random() < 0.5) else 2
        val = rng.randint(1, 50000)
        c10.append((op, val))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
