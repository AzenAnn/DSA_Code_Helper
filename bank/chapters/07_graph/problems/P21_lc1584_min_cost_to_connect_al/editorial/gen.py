import os
import random
import sys


def fmt(pts: list[tuple[int, int]]) -> str:
    lines = [str(len(pts))]
    for x, y in pts:
        lines.append(f"{x} {y}")
    return "\n".join(lines) + "\n"


def gen_unique(rng: random.Random, n: int, lo: int, hi: int) -> list[tuple[int, int]]:
    s = set()
    pts = []
    while len(pts) < n:
        p = (rng.randint(lo, hi), rng.randint(lo, hi))
        if p not in s:
            s.add(p)
            pts.append(p)
    return pts


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260721)

    c1 = [(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)]
    c2 = [(3, 12), (-2, 5), (-4, 1)]
    c3 = [(42, -17)]
    c4 = [(i * 7 - 100, 5) for i in range(40)]
    rng.shuffle(c4)
    c5 = [(i * 3, j * 3) for i in range(10) for j in range(10)]
    rng.shuffle(c5)
    # 06: extreme coordinates for long long test
    c6 = [(-1000000 + i * 20000, -1000000 + ((i * 37) % 100) * 20000) for i in range(100)]
    # 07: clusters + outliers n=300
    s7 = set()
    c7 = []
    centers = [(-500000, -500000), (0, 0), (500000, 500000), (-500000, 500000), (500000, -500000)]
    for cx, cy in centers:
        while len(c7) < (centers.index((cx, cy)) + 1) * 58:
            p = (cx + rng.randint(-1000, 1000), cy + rng.randint(-1000, 1000))
            if p not in s7:
                s7.add(p)
                c7.append(p)
    while len(c7) < 300:
        p = (rng.randint(-1000000, 1000000), rng.randint(-1000000, 1000000))
        if p not in s7:
            s7.add(p)
            c7.append(p)
    rng.shuffle(c7)
    # 08: n=800 random
    c8 = gen_unique(rng, 800, -50000, 50000)
    # 09: n=1000 full coordinate range (overflow-prone if using int)
    c9 = gen_unique(rng, 1000, -1000000, 1000000)
    # 10: n=1000 mixed diagonal + random
    c10 = gen_unique(rng, 1000, -1000000, 1000000)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, pts in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(pts))


if __name__ == "__main__":
    main()
