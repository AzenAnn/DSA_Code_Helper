import os
import random
import sys


def write_case(out_dir: str, cid: str, cap: int, trips: list[tuple[int, int, int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(trips)} {cap}\n")
        for num, frm, to in trips:
            f.write(f"{num} {frm} {to}\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260509)

    # 01: basic false
    write_case(out_dir, "01", 4, [(2, 1, 5), (3, 3, 7)])

    # 02: drop-off before pick-up at same point (true)
    write_case(out_dir, "02", 3, [(3, 1, 5), (3, 5, 9), (3, 9, 12)])

    # 03: unsorted input (true)
    write_case(out_dir, "03", 5, [(3, 3, 7), (2, 1, 5), (2, 5, 8), (3, 7, 10)])

    # 04: single trip over capacity by 1
    write_case(out_dir, "04", 10, [(11, 0, 100)])

    # 05: multiple trips same start point
    write_case(out_dir, "05", 10, [(4, 5, 10), (4, 5, 12), (3, 5, 8)])

    # 06: 10^9 huge coordinates seamless relay (true)
    trips6 = [
        (50000, 0, 200000000),
        (50000, 100000000, 500000000),
        (50000, 200000000, 800000000),
        (50000, 500000000, 1000000000),
        (50000, 800000000, 1000000000),
    ]
    rng.shuffle(trips6)
    write_case(out_dir, "06", 100000, trips6)

    # 07: start at 0 with interleaved drops
    write_case(out_dir, "07", 11, [
        (3, 0, 4),
        (2, 0, 2),
        (5, 2, 6),
        (4, 3, 5),
        (6, 4, 8),
        (5, 5, 9),
    ])

    # 08: medium n=2000 valid exact capacity
    # Construct 20 parallel lanes of non-overlapping intervals, each num=5 -> peak=100
    trips8 = []
    for lane in range(20):
        pos = rng.randint(0, 100)
        for _ in range(100):
            nxt = pos + rng.randint(1, 500)
            trips8.append((5, pos, nxt))
            pos = nxt + rng.randint(0, 50)
    rng.shuffle(trips8)
    write_case(out_dir, "08", 100, trips8)

    # 09: n=5000 exceeds capacity by 1 at one point
    trips9 = []
    for lane in range(25):
        pos = 0
        for _ in range(199):
            nxt = pos + rng.randint(10, 200)
            trips9.append((4, pos, nxt))
            pos = nxt
    # Add extra trips at the middle to make peak 101
    for _ in range(25):
        trips9.append((1, 1000, 1005))
    rng.shuffle(trips9)
    write_case(out_dir, "09", 100, trips9)

    # 10: stress n=9000 (~165KB) valid
    trips10 = []
    for lane in range(30):
        pos = rng.randint(0, 1000)
        for _ in range(300):
            nxt = pos + rng.randint(1, 100000)
            trips10.append((1000, pos, nxt))
            pos = nxt
    rng.shuffle(trips10)
    write_case(out_dir, "10", 30000, trips10)


if __name__ == "__main__":
    main()
