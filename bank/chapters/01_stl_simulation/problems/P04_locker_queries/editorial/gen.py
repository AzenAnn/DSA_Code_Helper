import os
import random
import sys


def write_ops(out_dir: str, cid: str, n: int, ops: list[tuple]) -> None:
    lines = [f"{n} {len(ops)}"]
    for op in ops:
        lines.append(" ".join(map(str, op)))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260104)

    # 01: basic sample
    ops01 = [
        (1, 3, 10000, 118014),
        (1, 1, 1, 1),
        (2, 3, 10000),
        (2, 1, 1),
    ]
    write_ops(out_dir, "01", 5, ops01)

    # 02: query empty slots before any write
    ops02 = [
        (2, 1, 1),
        (2, 10, 100000),
        (1, 5, 50, 0),
        (2, 5, 50),
        (2, 5, 51),
    ]
    write_ops(out_dir, "02", 10, ops02)

    # 03: overwrite, clear with k=0, re-insert
    ops03 = [
        (1, 2, 7, 100),
        (2, 2, 7),
        (1, 2, 7, 200),
        (2, 2, 7),
        (1, 2, 7, 0),
        (2, 2, 7),
        (1, 2, 7, 0),
        (2, 2, 7),
        (1, 2, 7, 999999999),
        (2, 2, 7),
        (2, 2, 8),
    ]
    write_ops(out_dir, "03", 5, ops03)

    # 04: boundary values
    ops04 = [
        (1, 1, 1, 1),
        (1, 1, 100000, 1000000000),
        (1, 100000, 1, 999999999),
        (1, 100000, 100000, 1000000000),
        (2, 1, 1),
        (2, 1, 100000),
        (2, 100000, 1),
        (2, 100000, 100000),
        (1, 100000, 100000, 0),
        (2, 100000, 100000),
    ]
    write_ops(out_dir, "04", 100000, ops04)

    # 05: single locker i=1 with 2000 operations
    ops05 = []
    keys05 = [rng.randint(1, 100000) for _ in range(300)]
    for _ in range(2000):
        j = rng.choice(keys05)
        if rng.random() < 0.55:
            k = 0 if rng.random() < 0.2 else rng.randint(1, 1_000_000_000)
            ops05.append((1, 1, j, k))
        else:
            ops05.append((2, 1, j))
    write_ops(out_dir, "05", 1, ops05)

    # 06: spread across 100000 lockers
    ops06 = []
    written06 = []
    for _ in range(2000):
        i = rng.randint(1, 100000)
        j = rng.randint(1, 100000)
        k = rng.randint(1, 1_000_000_000)
        ops06.append((1, i, j, k))
        written06.append((i, j))
    for i, j in rng.sample(written06, 1500):
        ops06.append((2, i, j))
    for _ in range(500):
        ops06.append((2, rng.randint(1, 100000), rng.randint(1, 100000)))
    write_ops(out_dir, "06", 100000, ops06)

    # 07: heavy read-only queries on nonexistent slots (5000 ops)
    ops07 = [(1, 1, 1, 777), (1, 100000, 100000, 888)]
    for _ in range(4996):
        ops07.append((2, rng.randint(1, 100000), rng.randint(1, 100000)))
    ops07.extend([(2, 1, 1), (2, 100000, 100000)])
    write_ops(out_dir, "07", 100000, ops07)

    # 08: large random sparse test (n=100000, q=11000)
    ops08 = []
    pool08 = [(rng.randint(1, 100000), rng.randint(1, 100000)) for _ in range(2500)]
    for _ in range(11000):
        if rng.random() < 0.55:
            i, j = rng.choice(pool08) if rng.random() < 0.8 else (rng.randint(1, 100000), rng.randint(1, 100000))
            k = 0 if rng.random() < 0.15 else rng.randint(1, 1_000_000_000)
            ops08.append((1, i, j, k))
        else:
            i, j = rng.choice(pool08) if rng.random() < 0.75 else (rng.randint(1, 100000), rng.randint(1, 100000))
            ops08.append((2, i, j))
    write_ops(out_dir, "08", 100000, ops08)

    # 09: large hotspot overwrite/clear/query test (n=100000, q=12000)
    ops09 = []
    hot09 = [(rng.randint(1, 100000), rng.randint(1, 100000)) for _ in range(150)]
    for _ in range(12000):
        i, j = rng.choice(hot09)
        if rng.random() < 0.6:
            k = 0 if rng.random() < 0.35 else rng.randint(1, 1_000_000_000)
            ops09.append((1, i, j, k))
        else:
            ops09.append((2, i, j))
    write_ops(out_dir, "09", 100000, ops09)

    # 10: large mixed sequential + random sparse test (n=100000, q=11000)
    ops10 = []
    active10 = []
    for step in range(1, 5501):
        i = (step * 17) % 100000 + 1
        j = (step * 31) % 100000 + 1
        k = rng.randint(1, 1_000_000_000)
        ops10.append((1, i, j, k))
        active10.append((i, j))
    for _ in range(5500):
        r = rng.random()
        if r < 0.25:
            i, j = rng.choice(active10)
            ops10.append((1, i, j, 0))
        elif r < 0.45:
            i, j = rng.choice(active10)
            ops10.append((1, i, j, rng.randint(1, 1_000_000_000)))
        else:
            i, j = rng.choice(active10) if rng.random() < 0.85 else (rng.randint(1, 100000), rng.randint(1, 100000))
            ops10.append((2, i, j))
    write_ops(out_dir, "10", 100000, ops10)


if __name__ == "__main__":
    main()
