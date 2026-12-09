import os
import random
import sys


def write_case(
    out_dir: str,
    cid: str,
    n: int,
    inserts: list[tuple[int, int]],
    deletes: list[int],
) -> None:
    lines = [str(n)]
    lines.extend(f"{k} {p}" for k, p in inserts)
    lines.append(str(len(deletes)))
    lines.extend(str(x) for x in deletes)
    content = "\n".join(lines) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260212)

    # 01: classic Luogu P1160 sample (with duplicate delete)
    write_case(out_dir, "01", 4, [(1, 0), (2, 1), (1, 0)], [3, 3])

    # 02: delete all -> EMPTY
    write_case(out_dir, "02", 3, [(1, 1), (2, 1)], [1, 2, 3])

    # 03: single student, no deletions
    write_case(out_dir, "03", 1, [], [])

    # 04: delete head and tail repeatedly
    write_case(
        out_dir,
        "04",
        8,
        [(1, 1), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (7, 1)],
        [1, 8, 2, 7],
    )

    # 05: all left insertions (reversed order)
    write_case(
        out_dir,
        "05",
        15,
        [(i - 1, 0) for i in range(2, 16)],
        [15, 1, 8],
    )

    # 06: all right insertions (sequential order)
    write_case(
        out_dir,
        "06",
        15,
        [(i - 1, 1) for i in range(2, 16)],
        [1, 15, 7],
    )

    # 07: heavy duplicate deletions
    ins07 = [(rng.randint(1, i - 1), rng.randint(0, 1)) for i in range(2, 51)]
    del07 = [rng.choice([1, 5, 10, 25, 50]) for _ in range(100)]
    write_case(out_dir, "07", 50, ins07, del07)

    # 08: medium random (N = 2000, M = 1000)
    ins08 = [(rng.randint(1, i - 1), rng.randint(0, 1)) for i in range(2, 2001)]
    del08 = [rng.randint(1, 2000) for _ in range(1000)]
    write_case(out_dir, "08", 2000, ins08, del08)

    # 09: stress head-insertions (adversarial to O(N^2) array insert, N = 15000, M = 7000)
    ins09 = [(i - 1, 0) for i in range(2, 15001)]
    del09 = rng.sample(range(1, 15001), 7000)
    write_case(out_dir, "09", 15000, ins09, del09)

    # 10: large random stress test (N = 20000, M = 10000, ~210 KB <= 250 KB)
    ins10 = [(rng.randint(1, i - 1), rng.randint(0, 1)) for i in range(2, 20001)]
    del10 = [rng.randint(1, 20000) for _ in range(10000)]
    write_case(out_dir, "10", 20000, ins10, del10)


if __name__ == "__main__":
    main()
