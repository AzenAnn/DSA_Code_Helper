import os
import random
import sys


def fmt(n: int, ops: list[tuple[int, int, int]]) -> str:
    lines = [f"{n} {len(ops)}"]
    for z, x, y in ops:
        lines.append(f"{z} {x} {y}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260722)

    # 01: basic
    c1 = (4, [(2, 1, 2), (1, 1, 2), (2, 1, 2), (1, 3, 4), (2, 1, 4), (1, 2, 3), (2, 1, 4)])
    # 02: self queries & duplicate merges
    c2 = (5, [(2, 1, 1), (1, 1, 1), (1, 2, 3), (1, 3, 2), (2, 2, 3), (2, 3, 3), (2, 1, 3)])
    # 03: N=1
    c3 = (1, [(2, 1, 1), (1, 1, 1), (2, 1, 1)])
    # 04: query only
    c4 = (20, [(2, i, j) for i in range(1, 11) for j in range(1, 11)])
    # 05: chain merge testing path compression
    ops5 = [(1, i, i + 1) for i in range(1, 500)]
    for _ in range(500):
        ops5.append((2, 1, rng.randint(1, 500)))
    c5 = (500, ops5)
    # 06: star & multi components
    ops6 = []
    for k in range(5):
        base = k * 40 + 1
        for i in range(1, 40):
            ops6.append((1, base, base + i))
    for _ in range(400):
        ops6.append((2, rng.randint(1, 200), rng.randint(1, 200)))
    c6 = (200, ops6)
    # 07: binary tree merges N=2000, M=6000
    ops7 = []
    step = 1
    while step < 2000:
        for i in range(1, 2001 - step, 2 * step):
            ops7.append((1, i, i + step))
        for _ in range(300):
            ops7.append((2, rng.randint(1, 2000), rng.randint(1, 2000)))
        step *= 2
    while len(ops7) < 6000:
        ops7.append((2, rng.randint(1, 2000), rng.randint(1, 2000)))
    c7 = (2000, ops7[:6000])
    # 08: long chain reverse merge N=10000, M=14000
    ops8 = [(1, i, i - 1) for i in range(10000, 1, -1)]
    for _ in range(4001):
        ops8.append((2, 1, rng.randint(1, 10000)))
    c8 = (10000, ops8)
    # 09: two big blocks separated then bridged N=10000, M=14000
    ops9 = []
    for i in range(1, 5000):
        ops9.append((1, i, i + 1))
    for i in range(5001, 10000):
        ops9.append((1, i, i + 1))
    for _ in range(2000):
        ops9.append((2, rng.randint(1, 5000), rng.randint(5001, 10000)))
    ops9.append((1, 2500, 7500))
    for _ in range(2001):
        ops9.append((2, rng.randint(1, 5000), rng.randint(5001, 10000)))
    c9 = (10000, ops9)
    # 10: random mixed N=10000, M=14500
    ops10 = []
    for _ in range(14500):
        z = 1 if rng.random() < 0.55 else 2
        ops10.append((z, rng.randint(1, 10000), rng.randint(1, 10000)))
    c10 = (10000, ops10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, ops) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, ops))


if __name__ == "__main__":
    main()
