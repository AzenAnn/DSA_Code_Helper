import os
import random
import sys


def fmt(n: int, ops) -> str:
    lines = [f"{n} {len(ops)}"]
    for x, y, r, z in ops:
        lines.append(f"{x} {y} {r} {z}")
    return "\n".join(lines) + "\n"


def rand_ops(rng: random.Random, n: int, m: int):
    ops = []
    for _ in range(m):
        x = rng.randint(1, n)
        y = rng.randint(1, n)
        max_r = min(x - 1, n - x, y - 1, n - y)
        r = rng.randint(0, max_r)
        z = rng.randint(0, 1)
        ops.append((x, y, r, z))
    return ops


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260519)

    c01 = fmt(5, [(2, 2, 1, 0), (3, 3, 1, 1), (4, 4, 1, 0), (3, 3, 2, 1)])
    c02 = fmt(1, [(1, 1, 0, 0), (1, 1, 0, 1), (1, 1, 0, 0)])
    c03 = fmt(5, [(3, 3, 2, 0)])
    c04 = fmt(5, [(3, 3, 2, 1)])
    c05 = fmt(7, [(4, 4, 3, 0)] * 4)
    # 06: paired cancellations
    base_ops = rand_ops(rng, 10, 10)
    ops06 = base_ops + [(x, y, r, 1 - z) for (x, y, r, z) in reversed(base_ops)]
    c06 = fmt(10, ops06)
    c07 = fmt(25, rand_ops(rng, 25, 50))
    c08 = fmt(60, rand_ops(rng, 60, 200))
    c09 = fmt(100, rand_ops(rng, 100, 350))
    c10 = fmt(150, rand_ops(rng, 150, 500))

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
