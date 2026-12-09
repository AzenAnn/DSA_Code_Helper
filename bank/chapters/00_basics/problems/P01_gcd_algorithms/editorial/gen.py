import os
import random
import sys


def write_case(out_dir: str, cid: str, pairs: list[tuple[int, int]]) -> None:
    lines = [str(len(pairs))]
    lines.extend(f"{a} {b}" for a, b in pairs)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260001)

    # 01: basic small numbers
    c01 = [(12, 18), (7, 13), (100, 25), (1000000, 999999), (48, 180), (54, 24)]
    write_case(out_dir, "01", c01)

    # 02: edge cases (equal, 1, multiples, reversed order)
    c02 = [
        (1, 1),
        (1, 1000000000),
        (1000000000, 1),
        (1000000000, 1000000000),
        (999999937, 999999937),
        (123456789, 246913578),
        (500000000, 1000000000),
        (1000000000, 500000000),
    ]
    write_case(out_dir, "02", c02)

    # 03: overflow cases (large coprime numbers whose LCM ~ 10^18)
    c03 = [
        (1000000000, 999999999),
        (999999937, 999999929),
        (999999893, 999999883),
        (998244353, 1000000007 - 8),
        (876543210, 987654321),
        (654321000, 765432000),
    ]
    for _ in range(50):
        a = rng.randint(500_000_000, 1_000_000_000)
        b = rng.randint(500_000_000, 1_000_000_000)
        c03.append((a, b))
    write_case(out_dir, "03", c03)

    # 04: Fibonacci consecutive pairs (worst-case Euclidean steps)
    fib = [1, 1]
    while fib[-1] + fib[-2] <= 1_000_000_000:
        fib.append(fib[-1] + fib[-2])
    c04 = []
    for i in range(1, len(fib)):
        c04.append((fib[i], fib[i - 1]))
        c04.append((fib[i - 1], fib[i]))
    write_case(out_dir, "04", c04)

    # 05: Large scale performance test T = 100000
    c05 = []
    for i in range(100_000):
        if i % 10 == 0:
            g = rng.randint(1, 100_000)
            a = g * rng.randint(1, 10_000)
            b = g * rng.randint(1, 10_000)
        else:
            a = rng.randint(1, 1_000_000_000)
            b = rng.randint(1, 1_000_000_000)
        c05.append((a, b))
    write_case(out_dir, "05", c05)


if __name__ == "__main__":
    main()
