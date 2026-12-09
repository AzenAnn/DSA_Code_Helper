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
    rng = random.Random(20260502)

    # 01: basic
    write_case(out_dir, "01", [
        "SET foo bar 1",
        "GET foo 1",
        "GET foo 3",
        "SET foo bar2 4",
        "GET foo 4",
        "GET foo 5",
    ])

    # 02: missing key and ts < first ts
    write_case(out_dir, "02", [
        "GET love 5",
        "SET love high 10",
        "SET love low 20",
        "GET love 5",
        "GET love 10",
        "GET love 15",
        "GET love 20",
        "GET love 25",
        "GET hate 25",
    ])

    # 03: multiple keys interleaved
    write_case(out_dir, "03", [
        "SET a v1 2",
        "SET b u1 5",
        "SET a v2 10",
        "GET a 1",
        "GET a 2",
        "GET a 9",
        "GET a 10",
        "GET b 4",
        "GET b 5",
        "SET b u2 12",
        "GET b 11",
        "GET b 12",
    ])

    # 04: many GETs on non-existent keys
    ops4 = [f"GET ghost{i} {i + 1}" for i in range(50)]
    ops4.append("SET real ok 100")
    ops4.extend([f"GET ghost{i} 200" for i in range(50)])
    ops4.append("GET real 99")
    ops4.append("GET real 100")
    write_case(out_dir, "04", ops4)

    # 05: single key many versions
    ops5 = []
    for i in range(1, 31):
        ops5.append(f"SET k val{i % 5} {i * 3}")
    for t in [1, 2, 3, 4, 30, 31, 89, 90, 91]:
        ops5.append(f"GET k {t}")
    write_case(out_dir, "05", ops5)

    # 06: 10^9 timestamps
    write_case(out_dir, "06", [
        "SET big first 500000000",
        "GET big 499999999",
        "GET big 500000000",
        "SET big second 999999999",
        "SET big third 1000000000",
        "GET big 999999998",
        "GET big 999999999",
        "GET big 1000000000",
    ])

    # 07: all GETs then one SET
    write_case(out_dir, "07", [
        "GET x 1",
        "GET y 100",
        "GET z 1000000000",
        "SET x only 1",
        "GET x 1",
    ])

    # 08: medium mixed q=2000
    ops8 = []
    keys8 = [f"k{i}" for i in range(30)]
    ts = 0
    for i in range(2000):
        if rng.random() < 0.45:
            ts += rng.randint(1, 5)
            k = rng.choice(keys8)
            ops8.append(f"SET {k} v{i} {ts}")
        else:
            k = rng.choice(keys8 + ["miss1", "miss2"])
            qts = rng.randint(1, max(1, ts + 10))
            ops8.append(f"GET {k} {qts}")
    write_case(out_dir, "08", ops8)

    # 09: single key heavy binary search q=5000
    ops9 = []
    ts = 0
    for i in range(2500):
        ts += rng.randint(1, 10)
        ops9.append(f"SET hot v{i} {ts}")
    for _ in range(2500):
        qts = rng.randint(1, ts + 20)
        ops9.append(f"GET hot {qts}")
    write_case(out_dir, "09", ops9)

    # 10: stress q=8000 multi-key (~140KB)
    ops10 = []
    keys10 = [f"u{i}" for i in range(200)]
    ts = 0
    for i in range(8000):
        if rng.random() < 0.5:
            ts += rng.randint(1, 100)
            k = rng.choice(keys10)
            ops10.append(f"SET {k} d{i} {ts}")
        else:
            k = rng.choice(keys10) if rng.random() < 0.9 else f"no{i % 20}"
            qts = rng.randint(1, max(1, ts + 50))
            ops10.append(f"GET {k} {qts}")
    write_case(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
