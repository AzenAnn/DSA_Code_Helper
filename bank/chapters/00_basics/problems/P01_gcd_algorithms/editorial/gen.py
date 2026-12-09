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

    # 03: coprime pairs & large primes
    primes = [2, 3, 5, 7, 101, 1009, 10007, 999983, 998244353, 999999883, 999999893, 999999929, 999999937]
    c03 = []
    for i in range(len(primes)):
        for j in range(i + 1, len(primes)):
            c03.append((primes[i], primes[j]))
    write_case(out_dir, "03", c03)

    # 04: overflow cases (large coprime numbers whose LCM ~ 10^18)
    c04 = [
        (1000000000, 999999999),
        (999999937, 999999929),
        (999999893, 999999883),
        (998244353, 999999999),
        (876543210, 987654321),
        (654321000, 765432000),
    ]
    for _ in range(50):
        a = rng.randint(500_000_000, 1_000_000_000)
        b = rng.randint(500_000_000, 1_000_000_000)
        c04.append((a, b))
    write_case(out_dir, "04", c04)

    # 05: Fibonacci consecutive pairs (worst-case Euclidean steps)
    fib = [1, 1]
    while fib[-1] + fib[-2] <= 1_000_000_000:
        fib.append(fib[-1] + fib[-2])
    c05 = []
    for i in range(1, len(fib)):
        c05.append((fib[i], fib[i - 1]))
        c05.append((fib[i - 1], fib[i]))
    write_case(out_dir, "05", c05)

    # 06: powers of 2 & highly composite numbers
    hcn = [1, 2, 4, 6, 12, 24, 36, 48, 60, 120, 360, 720, 5040, 55440, 720720, 21621600, 735134400]
    p2 = [1 << k for k in range(30)]
    c06 = []
    for i in range(len(hcn)):
        for j in range(i, len(hcn)):
            c06.append((hcn[i], hcn[j]))
    for i in range(0, len(p2), 3):
        for j in range(i, len(p2), 3):
            c06.append((p2[i], p2[j]))
    write_case(out_dir, "06", c06)

    # 07: large GCD but a*b overflows 32-bit int
    c07 = []
    for _ in range(200):
        g = rng.randint(1000, 50000)
        a = g * rng.randint(1000, 20000)
        b = g * rng.randint(1000, 20000)
        c07.append((a, b))
    write_case(out_dir, "07", c07)

    # 08: medium mixed distribution T = 3000
    c08 = []
    for i in range(3000):
        if i % 5 == 0:
            g = rng.randint(1, 50000)
            a = g * rng.randint(1, 20000)
            b = g * rng.randint(1, 20000)
        elif i % 5 == 1:
            a = rng.randint(1, 1000)
            b = rng.randint(1, 1_000_000_000)
        else:
            a = rng.randint(1, 1_000_000_000)
            b = rng.randint(1, 1_000_000_000)
        c08.append((a, b))
    write_case(out_dir, "08", c08)

    # 09: anti-brute-force T = 6000 large coprime / consecutive pairs
    c09 = []
    for i in range(6000):
        base = rng.randint(200_000_000, 999_999_998)
        if i % 3 == 0:
            c09.append((base, base + 1))
        elif i % 3 == 1:
            c09.append((base | 1, (base | 1) + 2))
        else:
            c09.append((fib[-1 - (i % 10)], fib[-2 - (i % 10)]))
    write_case(out_dir, "09", c09)

    # 10: large scale performance & fast I/O test T = 10000
    c10 = []
    for i in range(10000):
        if i % 10 == 0:
            g = rng.randint(1, 100_000)
            a = g * rng.randint(1, 10_000)
            b = g * rng.randint(1, 10_000)
        else:
            a = rng.randint(1, 1_000_000_000)
            b = rng.randint(1, 1_000_000_000)
        c10.append((a, b))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
