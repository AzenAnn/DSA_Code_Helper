import itertools
import os
import random
import sys


def gen_valid_popped(pushed: list[int], rng: random.Random) -> list[int]:
    st: list[int] = []
    popped: list[int] = []
    for x in pushed:
        st.append(x)
        while st and rng.random() < 0.55:
            popped.append(st.pop())
    while st:
        popped.append(st.pop())
    return popped


def write_case(out_dir: str, cid: str, groups: list[tuple[list[int], list[int]]]) -> None:
    lines = [str(len(groups))]
    for pushed, popped in groups:
        lines.append(str(len(pushed)))
        lines.append(" ".join(map(str, pushed)))
        lines.append(" ".join(map(str, popped)))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260307)

    # Case 01: basic sample
    write_case(out_dir, "01", [
        ([1, 2, 3, 4, 5], [4, 5, 3, 2, 1]),
        ([1, 2, 3, 4, 5], [4, 3, 5, 1, 2]),
    ])

    # Case 02: n=1 and n=2 all permutations
    write_case(out_dir, "02", [
        ([0], [0]),
        ([100], [100]),
        ([1, 2], [1, 2]),
        ([1, 2], [2, 1]),
        ([9, 3], [9, 3]),
        ([9, 3], [3, 9]),
    ])

    # Case 03: n=3 all 6 permutations
    c3 = [([1, 2, 3], list(p)) for p in itertools.permutations([1, 2, 3])]
    write_case(out_dir, "03", c3)

    # Case 04: reverse and identical sequences
    n4 = 200
    arr = list(range(1, n4 + 1))
    write_case(out_dir, "04", [
        (arr, arr),
        (arr, arr[::-1]),
        (arr, [2, 1] + arr[2:]),
        (arr, [n4, 1] + list(range(2, n4))),
    ])

    # Case 05: non-1..n large distinct values & shuffled pushed
    c5 = []
    for k in range(6):
        vals = rng.sample(range(0, 10**9), 150)
        if k % 2 == 0:
            pop = gen_valid_popped(vals, rng)
        else:
            pop = vals[:]
            rng.shuffle(pop)
        c5.append((vals, pop))
    write_case(out_dir, "05", c5)

    # Case 06: subtle buried 231 invalid patterns
    c6 = []
    for base_n in [10, 50, 100, 300]:
        pushed = list(range(1, base_n + 1))
        # valid with a local reverse block, then corrupt 3 items into 3,1,2 relative order
        pop_ok = gen_valid_popped(pushed, rng)
        c6.append((pushed, pop_ok))
        pop_bad = pushed[:]
        mid = base_n // 2
        pop_bad[mid - 1:mid + 2] = [pushed[mid + 1], pushed[mid - 1], pushed[mid]]
        c6.append((pushed, pop_bad))
    write_case(out_dir, "06", c6)

    # Case 07: 10 medium mixed groups
    c7 = []
    for i in range(10):
        n = 200
        pushed = list(range(1, n + 1))
        rng.shuffle(pushed)
        pop = gen_valid_popped(pushed, rng)
        if i % 2 == 1:
            # swap two far elements likely breaking stack order
            a = rng.randint(0, n // 3)
            b = rng.randint(2 * n // 3, n - 1)
            pop[a], pop[b] = pop[b], pop[a]
        c7.append((pushed, pop))
    write_case(out_dir, "07", c7)

    # Case 08: 5 valid groups of n=1000
    c8 = []
    for _ in range(5):
        pushed = list(range(1, 1001))
        rng.shuffle(pushed)
        pop = gen_valid_popped(pushed, rng)
        c8.append((pushed, pop))
    write_case(out_dir, "08", c8)

    # Case 09: 5 groups of n=1500 with single local perturbation
    c9 = []
    for i in range(5):
        n = 1500
        pushed = list(range(1, n + 1))
        pop = gen_valid_popped(pushed, rng)
        if i != 2:
            # Find a strict decreasing triple or swap near end
            pop[n - 3], pop[n - 1] = pop[n - 1], pop[n - 3]
        c9.append((pushed, pop))
    write_case(out_dir, "09", c9)

    # Case 10: large stress test (2 groups of n=9000, ~180 KB)
    n10 = 9000
    p1 = list(range(1, n10 + 1))
    rng.shuffle(p1)
    q1 = gen_valid_popped(p1, rng)
    p2 = list(range(1, n10 + 1))
    q2 = p2[::-1]
    # Make q2 invalid: reverse all except swap last two -> ..., 1, 2
    q2[-1], q2[-2] = q2[-2], q2[-1]
    write_case(out_dir, "10", [(p1, q1), (p2, q2)])


if __name__ == "__main__":
    main()
