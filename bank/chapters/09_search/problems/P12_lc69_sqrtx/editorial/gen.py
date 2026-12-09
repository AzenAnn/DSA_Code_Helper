import os
import random
import sys


def write_case(out_dir: str, cid: str, xs: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(xs)}\n")
        for x in xs:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260912)
    INT_MAX = 2147483647

    # 01: classic sample
    write_case(out_dir, "01", [4, 8, 0])

    # 02: small values 0..20
    write_case(out_dir, "02", list(range(21)))

    # 03: INT_MAX & 46340^2=2147395600 boundary (catches int32 mid*mid overflow!)
    write_case(
        out_dir,
        "03",
        [
            0,
            1,
            2,
            3,
            2147395599,
            2147395600,
            2147395601,
            INT_MAX - 1,
            INT_MAX,
        ],
    )

    # 04: k^2 - 1, k^2, k^2 + 1 around various k
    xs4 = []
    for k in [1, 2, 10, 99, 100, 1000, 10000, 32768, 46339, 46340]:
        for d in (-1, 0, 1):
            v = k * k + d
            if 0 <= v <= INT_MAX:
                xs4.append(v)
    write_case(out_dir, "04", xs4)

    # 05: powers of 2
    xs5 = []
    for p in range(31):
        v = 1 << p
        xs5.extend([v - 1, v])
    xs5.append(INT_MAX)
    write_case(out_dir, "05", xs5)

    # 06: medium random (T=500)
    write_case(out_dir, "06", [rng.randint(0, INT_MAX) for _ in range(500)])

    # 07: high-range critical square neighbors (T=2000)
    xs7 = []
    for _ in range(2000):
        k = rng.randint(40000, 46340)
        v = min(INT_MAX, max(0, k * k + rng.choice([-2, -1, 0, 1, 2])))
        xs7.append(v)
    write_case(out_dir, "07", xs7)

    # 08: larger random (T=6000)
    write_case(out_dir, "08", [rng.randint(0, INT_MAX) for _ in range(6000)])

    # 09: large square-neighbor stress (T=10000, ~105KB)
    xs9 = []
    for _ in range(10000):
        k = rng.randint(1, 46340)
        v = min(INT_MAX, k * k + rng.choice([-1, 0, 1]))
        xs9.append(v)
    write_case(out_dir, "09", xs9)

    # 10: full stress T=15000 high-value queries (~160KB, kills O(sqrt(x)) linear scan)
    xs10 = [rng.randint(1500000000, INT_MAX) for _ in range(15000)]
    write_case(out_dir, "10", xs10)


if __name__ == "__main__":
    main()
