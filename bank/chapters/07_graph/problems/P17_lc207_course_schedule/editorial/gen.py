import os
import random
import sys


def format_courses(n, reqs):
    lines = [f"{n} {len(reqs)}"]
    for a, b in reqs:
        lines.append(f"{a} {b}")
    return "\n".join(lines) + "\n"


def gen_random_dag(rng, n, m):
    perm = list(range(n))
    rng.shuffle(perm)
    reqs = []
    for _ in range(m):
        i = rng.randint(0, n - 2)
        j = rng.randint(i + 1, min(n - 1, i + 400))
        # edge perm[i] -> perm[j], meaning prereq(a=perm[j], b=perm[i])
        reqs.append((perm[j], perm[i]))
    return perm, reqs


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260717)

    # 01: LC 207 sample 1
    c1 = (2, [(1, 0)])

    # 02: LC 207 sample 2
    c2 = (2, [(1, 0), (0, 1)])

    # 03: No edges
    c3 = (10, [])

    # 04: Self-loop
    c4 = (5, [(1, 0), (2, 1), (3, 3), (4, 2)])

    # 05: Duplicate edges in valid DAG
    c5 = (6, [(1, 0), (1, 0), (2, 1), (3, 1), (4, 2), (4, 3), (5, 4), (5, 4)])

    # 06: Disconnected graph, valid large part + tiny 3-cycle
    e6 = [(i, i - 1) for i in range(1, 50)] + [(51, 50), (52, 51), (50, 52)]
    rng.shuffle(e6)
    c6 = (53, e6)

    # 07: Shuffled long DAG chain n=12000
    perm7 = list(range(12000))
    rng.shuffle(perm7)
    e7 = [(perm7[i + 1], perm7[i]) for i in range(11999)]
    rng.shuffle(e7)
    c7 = (12000, e7)

    # 08: Long cycle n=12000
    perm8 = list(range(12000))
    rng.shuffle(perm8)
    e8 = [(perm8[i + 1], perm8[i]) for i in range(11999)] + [(perm8[0], perm8[-1])]
    rng.shuffle(e8)
    c8 = (12000, e8)

    # 09: Large random DAG n=15000, m=18000 (YES)
    _, e9 = gen_random_dag(rng, 15000, 18000)
    c9 = (15000, e9)

    # 10: Large DAG + 1 hidden back-edge forming a cycle n=15000, m=18000 (NO)
    perm10, e10 = gen_random_dag(rng, 15000, 17990)
    # Build a guaranteed path perm10[100] -> perm10[101] -> ... -> perm10[108] -> perm10[100]
    for k in range(100, 108):
        e10.append((perm10[k + 1], perm10[k]))
    e10.append((perm10[100], perm10[108]))
    e10.append((perm10[5000], perm10[4000]))
    rng.shuffle(e10)
    c10 = (15000, e10)

    for idx, (n, reqs) in enumerate([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], 1):
        with open(os.path.join(out_dir, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_courses(n, reqs))


if __name__ == "__main__":
    main()
