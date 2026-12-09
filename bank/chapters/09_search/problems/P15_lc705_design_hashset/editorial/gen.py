import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n")
        for op in ops:
            f.write(op + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260915)

    # 01: official LC705 sample
    write_case(
        out_dir,
        "01",
        [
            "add 1",
            "add 2",
            "contains 1",
            "contains 3",
            "add 2",
            "contains 2",
            "remove 2",
            "contains 2",
        ],
    )

    # 02: empty set queries & repeated remove
    write_case(
        out_dir,
        "02",
        [
            "contains 0",
            "remove 0",
            "remove 1000000",
            "add 42",
            "add 42",
            "remove 42",
            "contains 42",
            "remove 42",
            "contains 42",
        ],
    )

    # 03: boundary keys 0 and 10^6
    write_case(
        out_dir,
        "03",
        [
            "add 0",
            "add 1000000",
            "contains 0",
            "contains 1000000",
            "contains 500000",
            "remove 0",
            "contains 0",
            "contains 1000000",
            "add 0",
            "contains 0",
        ],
    )

    # 04: hash collision chain mid-deletion test
    ops4 = []
    for mod in [769, 1009, 10007, 20011, 65537]:
        ks = [19 + i * mod for i in range(6) if 19 + i * mod <= 1000000]
        for k in ks:
            ops4.append(f"add {k}")
        if len(ks) >= 4:
            ops4.append(f"remove {ks[1]}")
            ops4.append(f"remove {ks[2]}")
            for k in ks:
                ops4.append(f"contains {k}")
    write_case(out_dir, "04", ops4)

    # 05: re-add existing key after tombstone earlier in chain (catches duplicate insertion bug!)
    ops5 = []
    for mod in [769, 1009, 10007, 65537]:
        k0, k1, k2 = 11, 11 + mod, 11 + 2 * mod
        if k2 <= 1000000:
            ops5.extend(
                [
                    f"add {k0}",
                    f"add {k1}",
                    f"add {k2}",
                    f"remove {k1}",
                    f"add {k2}",  # already exists -> MUST NOT create duplicate at k1!
                    f"contains {k2}",
                    f"remove {k2}",
                    f"contains {k2}",  # MUST be false!
                ]
            )
    write_case(out_dir, "05", ops5)

    # 06: small key set high churn
    ops6 = []
    for _ in range(600):
        k = rng.randint(0, 15)
        r = rng.random()
        if r < 0.40:
            ops6.append(f"add {k}")
        elif r < 0.75:
            ops6.append(f"contains {k}")
        else:
            ops6.append(f"remove {k}")
    write_case(out_dir, "06", ops6)

    # 07: medium random mixed (q=1500)
    ops7 = []
    pool7 = [rng.randint(0, 1000000) for _ in range(300)]
    for _ in range(1500):
        k = rng.choice(pool7) if rng.random() < 0.85 else rng.randint(0, 1000000)
        r = rng.random()
        if r < 0.42:
            ops7.append(f"add {k}")
        elif r < 0.78:
            ops7.append(f"contains {k}")
        else:
            ops7.append(f"remove {k}")
    write_case(out_dir, "07", ops7)

    # 08: heavy collision cluster stress (q=5000)
    ops8 = []
    cluster = [i * 1009 + 7 for i in range(400)] + [i * 769 + 3 for i in range(400)]
    for _ in range(5000):
        k = rng.choice(cluster)
        r = rng.random()
        if r < 0.42:
            ops8.append(f"add {k}")
        elif r < 0.78:
            ops8.append(f"contains {k}")
        else:
            ops8.append(f"remove {k}")
    write_case(out_dir, "08", ops8)

    # 09: large random full-range (q=10000, ~145KB)
    ops9 = []
    pool9 = [rng.randint(0, 1000000) for _ in range(2500)]
    for _ in range(10000):
        k = rng.choice(pool9) if rng.random() < 0.85 else rng.randint(0, 1000000)
        r = rng.random()
        if r < 0.42:
            ops9.append(f"add {k}")
        elif r < 0.78:
            ops9.append(f"contains {k}")
        else:
            ops9.append(f"remove {k}")
    write_case(out_dir, "09", ops9)

    # 10: high-churn tombstone stress (q=12000, ~170KB)
    ops10 = []
    active = []
    for _ in range(12000):
        r = rng.random()
        if r < 0.42 or not active:
            k = rng.randint(0, 1000000)
            active.append(k)
            ops10.append(f"add {k}")
        elif r < 0.74:
            k = active[rng.randrange(len(active))] if rng.random() < 0.7 else rng.randint(0, 1000000)
            ops10.append(f"contains {k}")
        else:
            k = active[rng.randrange(len(active))]
            ops10.append(f"remove {k}")
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
