import os
import random
import sys


def write_case(out_dir: str, cid: str, cap: int, ops: list[str]) -> None:
    lines = [f"{cap} {len(ops)}"] + ops
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260103)

    # 01: classic sample + extra steps
    write_case(out_dir, "01", 2, [
        "PUT 1 10",
        "PUT 2 20",
        "GET 1",
        "PUT 3 30",
        "GET 2",
        "PUT 4 40",
        "GET 1",
        "GET 3",
        "GET 4",
        "PUT 3 300",
        "PUT 5 50",
        "GET 4",
        "GET 3",
        "GET 5",
    ])

    # 02: capacity == 1
    write_case(out_dir, "02", 1, [
        "GET 10",
        "PUT 10 100",
        "GET 10",
        "PUT 10 200",
        "GET 10",
        "PUT 20 300",
        "GET 10",
        "GET 20",
        "PUT 30 -5",
        "GET 20",
        "GET 30",
    ])

    # 03: repeated PUT updates refreshing recency + negative keys/values + value == -1
    write_case(out_dir, "03", 3, [
        "PUT -1000000000 -1",
        "PUT 0 0",
        "PUT 1000000000 999999999",
        "PUT -1000000000 42",
        "PUT 5 55",
        "GET 0",
        "GET -1000000000",
        "GET 1000000000",
        "GET 5",
        "PUT 1000000000 123",
        "PUT 6 66",
        "GET 5",
        "GET -1000000000",
        "GET 1000000000",
        "GET 6",
    ])

    # 04: huge capacity (never evicts) & all-miss queries
    ops04 = ["GET 1", "GET -99", "GET 0"]
    for i in range(1, 31):
        ops04.append(f"PUT {i * 10} {i * i}")
    for i in range(1, 35):
        ops04.append(f"GET {i * 10}")
    ops04.append("PUT 10 -1")
    ops04.append("GET 10")
    write_case(out_dir, "04", 100000, ops04)

    # 05: GET keeps key alive across repeated evictions
    ops05 = ["PUT 1 11", "PUT 2 22", "PUT 3 33", "PUT 4 44"]
    for k in range(5, 35):
        ops05.append("GET 1")
        ops05.append(f"PUT {k} {k * 10}")
        ops05.append(f"GET {k - 3}")
    ops05.extend(["GET 1", "GET 2", "GET 32", "GET 33", "GET 34"])
    write_case(out_dir, "05", 4, ops05)

    # 06: thrashing + hot keys (C=50, Q=3000)
    ops06 = []
    for i in range(3000):
        if i % 4 == 0:
            k = rng.randint(1, 10)
            ops06.append(f"GET {k}")
        elif i % 2 == 0:
            k = rng.randint(1, 90)
            ops06.append(f"PUT {k} {rng.randint(-5000, 5000)}")
        else:
            k = rng.randint(1, 100)
            ops06.append(f"GET {k}")
    write_case(out_dir, "06", 50, ops06)

    # 07: medium random mixed hits/misses (C=100, Q=5000)
    ops07 = []
    for _ in range(5000):
        if rng.random() < 0.55:
            k = rng.randint(1, 300) if rng.random() < 0.8 else rng.randint(1, 20)
            v = rng.randint(-10000, 10000)
            ops07.append(f"PUT {k} {v}")
        else:
            k = rng.randint(1, 350)
            ops07.append(f"GET {k}")
    write_case(out_dir, "07", 100, ops07)

    # 08: medium-large dense updates (C=2000, Q=10000)
    ops08 = []
    for i in range(2000):
        ops08.append(f"PUT {i} {i - 1000}")
    for _ in range(8000):
        if rng.random() < 0.5:
            ops08.append(f"PUT {rng.randint(0, 3500)} {rng.randint(-99999, 99999)}")
        else:
            ops08.append(f"GET {rng.randint(0, 3500)}")
    write_case(out_dir, "08", 2000, ops08)

    # 09: sequential eviction stress (C=5000, Q=16000)
    ops09 = []
    for i in range(12000):
        ops09.append(f"PUT {i} {i}")
    for i in range(4000):
        ops09.append(f"GET {rng.randint(0, 12500)}")
    write_case(out_dir, "09", 5000, ops09)

    # 10: O(1) stress test C=8000, Q=20000 (compact <= 230KB)
    ops10 = []
    for i in range(8000):
        ops10.append(f"PUT {i} {i * 2 - 5}")
    for _ in range(12000):
        if rng.random() < 0.45:
            k = rng.randint(0, 14000)
            v = rng.randint(-9999, 9999)
            ops10.append(f"PUT {k} {v}")
        else:
            k = rng.randint(0, 15000)
            ops10.append(f"GET {k}")
    write_case(out_dir, "10", 8000, ops10)


if __name__ == "__main__":
    main()
