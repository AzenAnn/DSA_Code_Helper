import os
import random
import sys


def fmt(n: int, prereqs: list[tuple[int, int]]) -> str:
    lines = [f"{n} {len(prereqs)}"]
    for a, b in prereqs:
        lines.append(f"{a} {b}")
    return "\n".join(lines) + "\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260729)

    # 01: sample diamond
    c1 = (4, [(1, 0), (2, 0), (3, 1), (3, 2)])
    # 02: 2-cycle -> -1
    c2 = (2, [(1, 0), (0, 1)])
    # 03: single course & zero prereqs
    c3 = (1, [])
    # 04: self-loop -> -1
    c4 = (5, [(1, 0), (2, 2), (3, 1)])
    # 05: duplicate prereqs & isolated courses
    c5 = (8, [(1, 0), (1, 0), (2, 1), (3, 2), (3, 1), (3, 1), (5, 4)])
    # 06: isolated component has 6-cycle -> -1
    c6 = (12, [(1, 0), (2, 1), (3, 2), (7, 6), (8, 7), (9, 8), (10, 9), (11, 10), (6, 11)])
    # 07: long reverse chain n=1000 (999 -> 998 -> ... -> 0, so a=i, b=i+1)
    e7 = [(i, i + 1) for i in range(999)]
    rng.shuffle(e7)
    c7 = (1000, e7)
    # 08: large valid layered DAG n=2000, m=5000
    perm8 = list(range(2000))
    rng.shuffle(perm8)
    e8 = []
    for _ in range(5000):
        i = rng.randint(0, 1998)
        j = rng.randint(i + 1, 1999)
        # b = perm8[i], a = perm8[j]
        e8.append((perm8[j], perm8[i]))
    c8 = (2000, e8)
    # 09: large DAG + 1 back edge creating cycle n=2000, m=5000 -> -1
    perm9 = list(range(2000))
    rng.shuffle(perm9)
    e9 = [(perm9[i + 1], perm9[i]) for i in range(1999)]
    while len(e9) < 4999:
        i = rng.randint(0, 1998)
        j = rng.randint(i + 1, 1999)
        e9.append((perm9[j], perm9[i]))
    # back edge: perm9[1500] -> perm9[500], i.e., a=perm9[500], b=perm9[1500]
    e9.append((perm9[500], perm9[1500]))
    rng.shuffle(e9)
    c9 = (2000, e9)
    # 10: random DAG n=2000, m=5000
    perm10 = list(range(2000))
    rng.shuffle(perm10)
    e10 = []
    for _ in range(5000):
        i = rng.randint(0, 1998)
        j = rng.randint(i + 1, 1999)
        e10.append((perm10[j], perm10[i]))
    c10 = (2000, e10)

    cases = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]
    for idx, (n, prereqs) in enumerate(cases, 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fmt(n, prereqs))


if __name__ == "__main__":
    main()
