import os
import random
import sys


def has_halfway_tie(m: int, p: int, keys: list[int]) -> bool:
    slot = [-1] * m
    succ = 0
    for key in keys:
        d = key % p
        for i in range(m):
            pos = (d + i) % m
            if slot[pos] == -1:
                slot[pos] = key
                succ += i + 1
                break
    fail = 0
    for d in range(p):
        cmp_cnt = 0
        for i in range(m):
            cmp_cnt += 1
            if slot[(d + i) % m] == -1:
                break
        fail += cmp_cnt
    n = len(keys)
    tie_succ = (200 * succ) % n == 0 and ((200 * succ) // n) % 2 == 1
    tie_fail = (200 * fail) % p == 0 and ((200 * fail) // p) % 2 == 1
    return tie_succ or tie_fail


def write_case(out_dir: str, cid: str, m: int, p: int, keys: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {p} {len(keys)}\n")
        f.write(" ".join(map(str, keys)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260902)

    # 01: textbook classic (m=12, p=11, n=8)
    write_case(out_dir, "01", 12, 11, [19, 13, 33, 2, 6, 29, 17, 5])

    # 02: textbook second example (m=16, p=13, n=7, m != p)
    write_case(out_dir, "02", 16, 13, [18, 75, 60, 43, 54, 90, 46])

    # 03: key == 0 & wrap-around from end to 0 (m=10, p=7, n=7)
    write_case(out_dir, "03", 10, 7, [6, 13, 20, 27, 34, 0, 7])

    # 04: m=1, p=1, n=1 full table with key=0
    write_case(out_dir, "04", 1, 1, [0])

    # 05: p == m, zero collisions (ASL_succ = 1.00)
    write_case(out_dir, "05", 13, 13, [0, 14, 28, 42, 56, 70, 84, 98, 112])

    # 06: severe primary clustering (all keys congruent to 10 mod 11, wraps around m=15)
    keys6 = [10 + 11 * i for i in range(11)]
    write_case(out_dir, "06", 15, 11, keys6)

    # 07: full table boundary (m=19, p=17, n=19 -> every fail search scans all 19 slots)
    keys7 = [0, 1000000000, 999999999] + [i * 17 + (i % 5) for i in range(1, 17)]
    write_case(out_dir, "07", 19, 17, keys7)

    # 08: large table low load factor with huge keys up to 10^9 (m=1009, p=997, n=300)
    keys8 = [0, 1000000000] + rng.sample(range(1, 1_000_000_000), 298)
    while has_halfway_tie(1009, 997, keys8):
        keys8[-1] = rng.randint(1, 999_999_999)
    write_case(out_dir, "08", 1009, 997, keys8)

    # 09: large table high load factor (m=1009, p=997, n=700)
    keys9 = rng.sample(range(0, 1000000), 700)
    write_case(out_dir, "09", 1009, 997, keys9)

    # 10: max table size m=2000, p=1999, n=1800 (90% load factor, long probe chains)
    keys10 = [0] + rng.sample(range(1, 1000000000), 1799)
    while has_halfway_tie(2000, 1999, keys10):
        cand = rng.randint(1, 999_999_999)
        if cand not in keys10:
            keys10[-1] = cand
    write_case(out_dir, "10", 2000, 1999, keys10)


if __name__ == "__main__":
    main()
