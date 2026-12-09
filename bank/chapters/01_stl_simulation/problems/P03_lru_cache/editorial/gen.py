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

    # 04: medium random mixed hits/misses
    ops04 = []
    for _ in range(5000):
        if rng.random() < 0.55:
            k = rng.randint(1, 300) if rng.random() < 0.8 else rng.randint(1, 20)
            v = rng.randint(-10000, 10000)
            ops04.append(f"PUT {k} {v}")
        else:
            k = rng.randint(1, 350)
            ops04.append(f"GET {k}")
    write_case(out_dir, "04", 100, ops04)

    # 05: large scale O(1) stress test C=50000, Q=200000
    ops05 = []
    for i in range(50000):
        ops05.append(f"PUT {i} {i * 3 - 7}")
    for i in range(150000):
        r = rng.random()
        if r < 0.45:
            k = rng.randint(0, 80000)
            v = rng.randint(-1_000_000_000, 1_000_000_000)
            ops05.append(f"PUT {k} {v}")
        else:
            k = rng.randint(0, 85000)
            ops05.append(f"GET {k}")
    write_case(out_dir, "05", 50000, ops05)


if __name__ == "__main__":
    main()
