import os
import random
import sys


def format_ops(ops) -> str:
    lines = [str(len(ops))]
    for op, x in ops:
        lines.append(f"{op} {x}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260603)

    # 01: Sample + two-child root deletion + duplicates
    ops1 = [
        ("INSERT", 5),
        ("INSERT", 3),
        ("INSERT", 7),
        ("INSERT", 2),
        ("INSERT", 4),
        ("INSERT", 5),
        ("FIND", 4),
        ("DELETE", 5),
        ("FIND", 5),
        ("DELETE", 99),
    ]

    # 02: Delete everything to EMPTY + negative extremes
    ops2 = [
        ("INSERT", 0),
        ("INSERT", -1000000000),
        ("INSERT", 1000000000),
        ("FIND", -1000000000),
        ("DELETE", 0),
        ("FIND", 0),
        ("DELETE", 1000000000),
        ("DELETE", -1000000000),
        ("DELETE", -1000000000),
        ("FIND", 1000000000),
    ]

    # 03: Skewed insertions + targeted deletions (Q=1200)
    ops3 = []
    for i in range(1, 501):
        ops3.append(("INSERT", i * 2))
    for i in range(1, 501, 2):
        ops3.append(("DELETE", i * 2))
    for i in range(1, 201):
        ops3.append(("FIND", i * 2))
    for i in range(1, 251):
        ops3.append(("INSERT", -i))

    # 04: Large random mixed operations (Q=3000)
    ops4 = []
    pool = [rng.randint(-50000, 50000) for _ in range(600)]
    for _ in range(3000):
        r = rng.random()
        val = rng.choice(pool) if rng.random() < 0.85 else rng.randint(-1000000000, 1000000000)
        if r < 0.48:
            ops4.append(("INSERT", val))
        elif r < 0.78:
            ops4.append(("DELETE", val))
        else:
            ops4.append(("FIND", val))

    cases = [
        ("01", format_ops(ops1)),
        ("02", format_ops(ops2)),
        ("03", format_ops(ops3)),
        ("04", format_ops(ops4)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
