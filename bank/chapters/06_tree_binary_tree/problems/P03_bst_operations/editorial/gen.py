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
        ("INSERT", 5), ("INSERT", 3), ("INSERT", 7), ("INSERT", 2),
        ("INSERT", 4), ("INSERT", 5), ("FIND", 4), ("DELETE", 5),
        ("FIND", 5), ("DELETE", 99),
    ]

    # 02: Delete everything to EMPTY + negative extremes
    ops2 = [
        ("INSERT", 0), ("INSERT", -1000000000), ("INSERT", 1000000000),
        ("FIND", -1000000000), ("DELETE", 0), ("FIND", 0),
        ("DELETE", 1000000000), ("DELETE", -1000000000),
        ("DELETE", -1000000000), ("FIND", 1000000000),
    ]

    # 03: Duplicate inserts ignored + deleting non-existent on empty & non-empty tree
    ops3 = [
        ("FIND", 10), ("DELETE", 10),
        ("INSERT", 10), ("INSERT", 10), ("INSERT", 10),
        ("INSERT", 5), ("INSERT", 5), ("INSERT", 15), ("INSERT", 15),
        ("DELETE", 7), ("DELETE", 12), ("FIND", 10), ("FIND", 5), ("FIND", 15),
        ("DELETE", 10), ("FIND", 10), ("DELETE", 10),
    ]

    # 04: All 4 deletion cases: leaf, left-only, right-only, two-children
    ops4 = [
        ("INSERT", 50), ("INSERT", 30), ("INSERT", 70),
        ("INSERT", 20), ("INSERT", 10),  # 20 has left-only
        ("INSERT", 60), ("INSERT", 65),  # 60 has right-only
        ("INSERT", 80), ("INSERT", 75), ("INSERT", 90),  # 80 has two children
        ("DELETE", 10),   # leaf
        ("DELETE", 20),   # now leaf
        ("DELETE", 60),   # right-only (65)
        ("DELETE", 80),   # two-children (successor 90 is direct right child)
        ("INSERT", 40), ("INSERT", 35), ("INSERT", 37),
        ("DELETE", 30),   # right-only with deep subtree
        ("DELETE", 50),   # root two-children (successor 65)
        ("FIND", 50), ("FIND", 65), ("FIND", 37), ("FIND", 80), ("FIND", 90),
    ]

    # 05: Repeated root deletion (successor direct right child AND deep leftmost in right subtree)
    vals5 = [50, 25, 75, 12, 37, 62, 87, 55, 68, 52, 58, 53]
    ops5 = [("INSERT", v) for v in vals5]
    for v in [50, 52, 53, 55, 58, 62, 75, 25]:
        ops5.append(("DELETE", v))
        ops5.append(("FIND", v))
    ops5.extend([("FIND", 68), ("FIND", 87), ("FIND", 12), ("FIND", 37)])

    # 06: Ascending skewed insertions + deletions (Q=1200)
    ops6 = []
    for i in range(1, 501):
        ops6.append(("INSERT", i * 2))
    for i in range(1, 501, 2):
        ops6.append(("DELETE", i * 2))
    for i in range(1, 201):
        ops6.append(("FIND", i * 2))
    for i in range(1, 251):
        ops6.append(("INSERT", -i))

    # 07: Descending skewed left-chain insertions + deletions (Q=1500)
    ops7 = []
    for i in range(600, 0, -1):
        ops7.append(("INSERT", i * 3))
    for i in range(600, 0, -2):
        ops7.append(("DELETE", i * 3))
    for i in range(1, 301):
        ops7.append(("FIND", i * 3))
    for i in range(1, 301):
        ops7.append(("INSERT", i * 3 + 1))

    # 08: Repeated build-and-wipe cycles + hot-key churn (Q=2000)
    ops8 = []
    for cycle in range(5):
        keys = [rng.randint(-500, 500) for _ in range(150)]
        for k in keys:
            ops8.append(("INSERT", k))
        for _ in range(100):
            ops8.append(("FIND", rng.randint(-520, 520)))
        rng.shuffle(keys)
        for k in keys:
            ops8.append(("DELETE", k))
    assert len(ops8) == 2000

    # 09: Extreme value range + dense queries (Q=2500)
    ops9 = []
    pool9 = [-1000000000, -999999999, 0, 999999999, 1000000000] + [
        rng.randint(-1000000000, 1000000000) for _ in range(400)
    ]
    for _ in range(2500):
        r = rng.random()
        v = rng.choice(pool9) if rng.random() < 0.88 else rng.randint(-1000000000, 1000000000)
        if r < 0.42:
            ops9.append(("INSERT", v))
        elif r < 0.72:
            ops9.append(("DELETE", v))
        else:
            ops9.append(("FIND", v))

    # 10: Large random mixed operations (Q=3000)
    ops10 = []
    pool10 = [rng.randint(-50000, 50000) for _ in range(600)]
    for _ in range(3000):
        r = rng.random()
        val = rng.choice(pool10) if rng.random() < 0.85 else rng.randint(-1000000000, 1000000000)
        if r < 0.48:
            ops10.append(("INSERT", val))
        elif r < 0.78:
            ops10.append(("DELETE", val))
        else:
            ops10.append(("FIND", val))

    all_ops = [ops1, ops2, ops3, ops4, ops5, ops6, ops7, ops8, ops9, ops10]
    for idx, ops in enumerate(all_ops, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_ops(ops))


if __name__ == "__main__":
    main()
