import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, perm: list[int]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(perm)} {m}\n")
        f.write(" ".join(map(str, perm)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260108)

    # 01: basic sample-like
    write_case(out_dir, "01", 3, [1, 2, 3, 4, 5])

    # 02: minimum n=2, m=1
    write_case(out_dir, "02", 1, [1, 2])

    # 03: single step full suffix reversal carry: [1, 6, 5, 4, 3, 2] -> [2, 1, 3, 4, 5, 6]
    write_case(out_dir, "03", 1, [1, 6, 5, 4, 3, 2])

    # 04: advance exactly to the largest permutation (4! = 24, from [2, 4, 3, 1] + 12 -> [4, 3, 2, 1])
    # Rank of [3, 4, 2, 1] is 18 (1-indexed), [4, 3, 2, 1] is 24 -> diff 6
    write_case(out_dir, "04", 6, [3, 4, 2, 1])

    # 05: medium small random n=20, m=50
    p05 = list(range(1, 21))
    rng.shuffle(p05)
    # ensure not near the very end by sorting first 5 ascending
    p05[:5] = sorted(p05[:5])
    write_case(out_dir, "05", 50, p05)

    # 06: large length single big carry across index 0: [1, n, n-1, ..., 2]
    n06 = 2000
    p06 = [1] + list(range(n06, 1, -1))
    write_case(out_dir, "06", 1, p06)

    # 07: n=1000, m=100 random
    p07 = list(range(1, 1001))
    rng.shuffle(p07)
    p07[:10] = sorted(p07[:10])
    write_case(out_dir, "07", 100, p07)

    # 08: long descending suffix triggering big carry at step 1 then 99 more steps
    n08 = 4000
    p08 = [10, 20, 30] + sorted([x for x in range(1, n08 + 1) if x not in (10, 20, 30)], reverse=True)
    write_case(out_dir, "08", 100, p08)

    # 09: n=5000, m=100 random
    p09 = list(range(1, 5001))
    rng.shuffle(p09)
    p09[:10] = sorted(p09[:10])
    write_case(out_dir, "09", 100, p09)

    # 10: max scale n=10000, m=100
    p10 = list(range(1, 10001))
    rng.shuffle(p10)
    p10[:10] = sorted(p10[:10])
    write_case(out_dir, "10", 100, p10)


if __name__ == "__main__":
    main()
