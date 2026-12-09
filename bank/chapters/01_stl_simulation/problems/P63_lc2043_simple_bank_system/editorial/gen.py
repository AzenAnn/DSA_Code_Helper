import os
import random
import sys


def write_case(out_dir: str, cid: str, balances: list[int], ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(balances)} {len(ops)}\n")
        f.write(" ".join(map(str, balances)) + "\n")
        f.write("\n".join(ops) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260505)

    # 01: basic sample
    write_case(out_dir, "01", [10, 100, 20, 50, 30], [
        "WITHDRAW 3 10",
        "TRANSFER 5 1 20",
        "DEPOSIT 5 20",
        "TRANSFER 3 4 15",
        "WITHDRAW 10 50",
    ])

    # 02: out of range account IDs (0, negative, n+1)
    write_case(out_dir, "02", [50, 50, 50], [
        "DEPOSIT 0 10",
        "DEPOSIT -1 10",
        "DEPOSIT 4 10",
        "WITHDRAW 0 10",
        "WITHDRAW 4 0",
        "TRANSFER 0 1 10",
        "TRANSFER 1 0 10",
        "TRANSFER 1 4 10",
        "TRANSFER 4 1 10",
        "TRANSFER 1 3 50",
        "WITHDRAW 3 100",
    ])

    # 03: self-transfer valid & invalid
    write_case(out_dir, "03", [100, 0], [
        "TRANSFER 1 1 100",
        "TRANSFER 1 1 101",
        "TRANSFER 2 2 0",
        "TRANSFER 2 2 1",
        "WITHDRAW 1 100",
        "TRANSFER 1 1 1",
    ])

    # 04: zero money operations & exact drain
    write_case(out_dir, "04", [0, 1, 2], [
        "WITHDRAW 1 0",
        "DEPOSIT 1 0",
        "TRANSFER 1 2 0",
        "WITHDRAW 1 1",
        "TRANSFER 3 1 2",
        "WITHDRAW 3 1",
        "WITHDRAW 1 2",
        "WITHDRAW 1 1",
    ])

    # 05: 64-bit large money (10^12)
    big = 10**12
    write_case(out_dir, "05", [big, big, 0], [
        f"DEPOSIT 1 {big}",
        f"DEPOSIT 1 {big}",
        f"TRANSFER 1 3 {3 * big}",
        f"WITHDRAW 1 1",
        f"TRANSFER 3 2 {big}",
        f"WITHDRAW 2 {2 * big}",
        f"WITHDRAW 2 1",
        f"WITHDRAW 3 {2 * big}",
    ])

    # 06: n=1
    write_case(out_dir, "06", [500], [
        "WITHDRAW 1 200",
        "DEPOSIT 1 300",
        "TRANSFER 1 1 600",
        "TRANSFER 1 1 601",
        "TRANSFER 1 2 100",
        "WITHDRAW 1 600",
        "WITHDRAW 1 1",
    ])

    # 07: transfer chain
    write_case(out_dir, "07", [10, 0, 0, 0, 0], [
        "TRANSFER 1 2 10",
        "TRANSFER 2 3 10",
        "TRANSFER 3 4 10",
        "TRANSFER 4 5 10",
        "WITHDRAW 1 1",
        "WITHDRAW 5 10",
        "WITHDRAW 5 1",
        "DEPOSIT 1 5",
        "TRANSFER 1 5 5",
        "WITHDRAW 5 5",
    ])

    # 08: medium n=200, q=2000
    n8 = 200
    bal8 = [rng.randint(0, 10000) for _ in range(n8)]
    ops8 = []
    for _ in range(2000):
        t = rng.randint(0, 2)
        if t == 0:
            ops8.append(f"TRANSFER {rng.randint(0, n8 + 2)} {rng.randint(0, n8 + 2)} {rng.randint(0, 8000)}")
        elif t == 1:
            ops8.append(f"DEPOSIT {rng.randint(0, n8 + 2)} {rng.randint(0, 5000)}")
        else:
            ops8.append(f"WITHDRAW {rng.randint(0, n8 + 2)} {rng.randint(0, 8000)}")
    write_case(out_dir, "08", bal8, ops8)

    # 09: high failure rate n=1000, q=5000
    n9 = 1000
    bal9 = [rng.randint(0, 100) for _ in range(n9)]
    ops9 = []
    for _ in range(5000):
        t = rng.randint(0, 2)
        if t == 0:
            a1 = rng.randint(-10, n9 + 20)
            a2 = rng.randint(-10, n9 + 20)
            ops9.append(f"TRANSFER {a1} {a2} {rng.randint(0, 200)}")
        elif t == 1:
            ops9.append(f"DEPOSIT {rng.randint(-10, n9 + 20)} {rng.randint(0, 50)}")
        else:
            ops9.append(f"WITHDRAW {rng.randint(-10, n9 + 20)} {rng.randint(0, 200)}")
    write_case(out_dir, "09", bal9, ops9)

    # 10: stress n=3000, q=5000 with large 64-bit numbers (~165KB)
    n10 = 3000
    bal10 = [rng.randint(10**9, 10**11) for _ in range(n10)]
    ops10 = []
    for _ in range(5000):
        t = rng.randint(0, 2)
        if t == 0:
            ops10.append(f"TRANSFER {rng.randint(1, n10)} {rng.randint(1, n10)} {rng.randint(0, 5 * 10**10)}")
        elif t == 1:
            ops10.append(f"DEPOSIT {rng.randint(1, n10 + 5)} {rng.randint(0, 10**10)}")
        else:
            ops10.append(f"WITHDRAW {rng.randint(0, n10)} {rng.randint(0, 5 * 10**10)}")
    write_case(out_dir, "10", bal10, ops10)


if __name__ == "__main__":
    main()
