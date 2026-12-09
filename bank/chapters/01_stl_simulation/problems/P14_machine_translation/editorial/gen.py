import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, words: list[int]) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {len(words)}\n")
        f.write(" ".join(map(str, words)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260114)

    # 01: classic sample
    write_case(out_dir, "01", 3, [1, 2, 1, 5, 4, 4, 1])

    # 02: FIFO vs LRU distinguishing test
    # M=2, [1, 2, 1, 3, 1, 2, 3, 1, 2] -> FIFO misses 1,2,3,1,2,3,1,2... (strictly differs from LRU)
    write_case(out_dir, "02", 2, [1, 2, 1, 3, 1, 2, 2, 4, 2, 1])

    # 03: M=1 boundary & word ID 0
    write_case(out_dir, "03", 1, [0, 0, 1, 1, 0, 2, 2, 2, 0, 0])

    # 04: M >= N (never evicts)
    write_case(out_dir, "04", 50, [0, 5, 10, 5, 0, 99, 10, 42, 42, 7, 100000, 0])

    # 05: all same word + max word ID 100000 in second half? Keep pure single word + large ID check
    # Let's test large word IDs up to 100000 with small M=5
    c05 = [100000] * 20 + [99999, 100000, 0, 50000, 77777, 88888, 100000, 99999, 0]
    write_case(out_dir, "05", 5, c05)

    # 06: thrashing cycle of length M+1 (M=10, 0..10 repeated 100 times -> 100% miss)
    c06 = [i % 11 for i in range(1100)]
    write_case(out_dir, "06", 10, c06)

    # 07: exact fit cycle of length M (M=100, 0..99 repeated 20 times -> only 100 misses)
    c07 = [i % 100 for i in range(2000)]
    write_case(out_dir, "07", 100, c07)

    # 08: medium random M=50, N=5000, IDs in [0, 100000] with 200 distinct words
    vocab08 = rng.sample(range(100001), 200)
    c08 = [rng.choice(vocab08) for _ in range(5000)]
    write_case(out_dir, "08", 50, c08)

    # 09: hot-spot locality M=200, N=20000 (80% from 150 hot words, 20% from 850 cold words)
    c09 = []
    for _ in range(20000):
        if rng.random() < 0.8:
            c09.append(rng.randint(0, 149))
        else:
            c09.append(rng.randint(150, 999))
    write_case(out_dir, "09", 200, c09)

    # 10: stress test M=1000, N=50000 with IDs in [0, 1999] (file size ~225 KB <= 250 KB)
    c10 = [rng.randint(0, 1999) for _ in range(50000)]
    write_case(out_dir, "10", 1000, c10)


if __name__ == "__main__":
    main()
