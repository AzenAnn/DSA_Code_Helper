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
    rng = random.Random(20260914)

    # 01: official LC706 sample
    write_case(
        out_dir,
        "01",
        [
            "put 1 1",
            "put 2 2",
            "get 1",
            "get 3",
            "put 2 1",
            "get 2",
            "remove 2",
            "get 2",
        ],
    )

    # 02: empty get & remove non-existent
    write_case(
        out_dir,
        "02",
        [
            "get 0",
            "remove 0",
            "remove 999999",
            "get 1000000",
            "put 5 50",
            "remove 5",
            "remove 5",
            "get 5",
        ],
    )

    # 03: boundary keys & value=0
    write_case(
        out_dir,
        "03",
        [
            "put 0 0",
            "get 0",
            "put 1000000 0",
            "get 1000000",
            "put 0 1000000",
            "get 0",
            "remove 0",
            "get 0",
            "get 1000000",
        ],
    )

    # 04: hash collision chain mid-deletion test across common table moduli
    ops4 = []
    for mod in [769, 1009, 10007, 20011, 65537]:
        ks = [13 + i * mod for i in range(6) if 13 + i * mod <= 1000000]
        for idx, k in enumerate(ks):
            ops4.append(f"put {k} {idx * 100 + 7}")
        if len(ks) >= 4:
            ops4.append(f"remove {ks[1]}")
            ops4.append(f"remove {ks[2]}")
            for k in ks:
                ops4.append(f"get {k}")
    write_case(out_dir, "04", ops4)

    # 05: update existing key AFTER deleting earlier slot in probe chain (duplicate-insert bug trap!)
    ops5 = []
    for mod in [769, 1009, 10007, 65537]:
        k0, k1, k2 = 5, 5 + mod, 5 + 2 * mod
        if k2 <= 1000000:
            ops5.extend(
                [
                    f"put {k0} 10",
                    f"put {k1} 20",
                    f"put {k2} 30",
                    f"remove {k1}",
                    f"put {k2} 99",  # MUST update k2, NOT insert a second copy at k1's tombstone!
                    f"get {k2}",
                    f"remove {k2}",
                    f"get {k2}",  # If duplicated, old copy 30 would leak out here!
                ]
            )
    write_case(out_dir, "05", ops5)

    # 06: repeated overwrite & reinsert churn on small key set
    ops6 = []
    for i in range(600):
        k = rng.randint(0, 15)
        r = rng.random()
        if r < 0.45:
            ops6.append(f"put {k} {rng.randint(0, 1000)}")
        elif r < 0.75:
            ops6.append(f"get {k}")
        else:
            ops6.append(f"remove {k}")
    write_case(out_dir, "06", ops6)

    # 07: medium mixed operations (q=1500)
    ops7 = []
    pool7 = [rng.randint(0, 1000000) for _ in range(300)]
    for _ in range(1500):
        k = rng.choice(pool7) if rng.random() < 0.85 else rng.randint(0, 1000000)
        r = rng.random()
        if r < 0.45:
            ops7.append(f"put {k} {rng.randint(0, 1000000)}")
        elif r < 0.80:
            ops7.append(f"get {k}")
        else:
            ops7.append(f"remove {k}")
    write_case(out_dir, "07", ops7)

    # 08: heavy collision cluster stress (keys multiples of 1009 & 769, q=5000)
    ops8 = []
    cluster = [i * 1009 + 7 for i in range(400)] + [i * 769 + 3 for i in range(400)]
    for _ in range(5000):
        k = rng.choice(cluster)
        r = rng.random()
        if r < 0.45:
            ops8.append(f"put {k} {rng.randint(0, 100000)}")
        elif r < 0.80:
            ops8.append(f"get {k}")
        else:
            ops8.append(f"remove {k}")
    write_case(out_dir, "08", ops8)

    # 09: large random full-range (q=10000, ~140KB)
    ops9 = []
    pool9 = [rng.randint(0, 1000000) for _ in range(2500)]
    for _ in range(10000):
        k = rng.choice(pool9) if rng.random() < 0.85 else rng.randint(0, 1000000)
        r = rng.random()
        if r < 0.45:
            ops9.append(f"put {k} {rng.randint(0, 1000000)}")
        elif r < 0.80:
            ops9.append(f"get {k}")
        else:
            ops9.append(f"remove {k}")
    write_case(out_dir, "09", ops9)

    # 10: high-churn tombstone stress (q=12000, ~165KB)
    ops10 = []
    active = []
    for step in range(12000):
        r = rng.random()
        if r < 0.42 or not active:
            k = rng.randint(0, 1000000)
            active.append(k)
            ops10.append(f"put {k} {rng.randint(0, 1000000)}")
        elif r < 0.72:
            k = active[rng.randrange(len(active))] if rng.random() < 0.7 else rng.randint(0, 1000000)
            ops10.append(f"get {k}")
        else:
            idx = rng.randrange(len(active))
            k = active[idx]
            ops10.append(f"remove {k}")
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
