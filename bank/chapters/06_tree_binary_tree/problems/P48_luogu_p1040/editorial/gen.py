#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def solve_score(d: list[int]) -> int:
    n = len(d)
    dp = [[1] * (n + 2) for _ in range(n + 2)]
    for i in range(1, n + 1):
        dp[i][i] = d[i - 1]
    for length in range(2, n + 1):
        for l in range(1, n - length + 2):
            r = l + length - 1
            best = -1
            for k in range(l, r + 1):
                lv = 1 if k == l else dp[l][k - 1]
                rv = 1 if k == r else dp[k + 1][r]
                cand = lv * rv + d[k - 1]
                if cand > best:
                    best = cand
            dp[l][r] = best
    return dp[1][n]


def write_case(idx: int, d: list[int]) -> None:
    ans = solve_score(d)
    assert ans <= 4_000_000_000, f"Case {idx} score {ans} > 4e9"
    os.makedirs(CASE_DIR, exist_ok=True)
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(d)}\n" + " ".join(map(str, d)) + "\n")


def main() -> None:
    rng = random.Random(20260648)

    # 01: sample
    write_case(1, [5, 7, 1, 2, 10])
    # 02: n=1
    write_case(2, [99])
    # 03: n=2 tie (1*5+5=10 vs 5*1+5=10 -> lexicographically smaller root 1 -> 1 2)
    write_case(3, [5, 5])
    # 04: all equal n=8
    write_case(4, [3] * 8)
    # 05: strictly increasing n=12
    write_case(5, list(range(1, 13)))
    # 06: strictly decreasing n=12
    write_case(6, list(range(12, 0, -1)))
    # 07: medium high weights n=15
    write_case(7, [10, 2, 15, 3, 12, 1, 8, 9, 4, 14, 2, 7, 11, 5, 6])

    # 08: n=24 with score in (2^31, 4*10^9) to test 64-bit integer
    d8 = None
    for _ in range(500):
        cand = [rng.randint(2, 11) for _ in range(24)]
        sc = solve_score(cand)
        if 2_200_000_000 <= sc <= 3_900_000_000:
            d8 = cand
            break
    assert d8 is not None
    write_case(8, d8)

    # 09: n=28 random bounded
    d9 = None
    for _ in range(500):
        cand = [rng.randint(1, 6) for _ in range(28)]
        sc = solve_score(cand)
        if 500_000_000 <= sc <= 3_800_000_000:
            d9 = cand
            break
    assert d9 is not None
    write_case(9, d9)

    # 10: max n=30 with score > 2^31-1 and <= 4e9
    d10 = None
    for _ in range(1000):
        cand = [rng.randint(2, 6) for _ in range(30)]
        sc = solve_score(cand)
        if 2_300_000_000 <= sc <= 3_950_000_000:
            d10 = cand
            break
    assert d10 is not None
    write_case(10, d10)


if __name__ == "__main__":
    main()
