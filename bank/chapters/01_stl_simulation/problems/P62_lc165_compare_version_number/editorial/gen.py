import os
import random
import sys


def write_case(out_dir: str, cid: str, pairs: list[tuple[str, str]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(pairs)}\n")
        for a, b in pairs:
            f.write(f"{a} {b}\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260504)

    # 01: basic
    write_case(out_dir, "01", [
        ("1.01", "1.001"),
        ("1.0", "1.0.0.0"),
        ("0.1", "1.1"),
        ("1.0.1", "1"),
    ])

    # 02: trailing non-zero vs shorter
    write_case(out_dir, "02", [
        ("1.0.0.1", "1"),
        ("1", "1.0.0.1"),
        ("2.0.0.0.0", "2.0"),
        ("2.0.0.0.1", "2.0.0.0.0"),
        ("2.0.0.0.0", "2.0.0.0.1"),
    ])

    # 03: lex vs numeric ("1.10" > "1.2")
    write_case(out_dir, "03", [
        ("1.2", "1.10"),
        ("1.10", "1.2"),
        ("1.9.9", "1.10.0"),
        ("10.0", "2.99.99"),
        ("009.100", "9.000100"),
    ])

    # 04: all zeros & heavy leading zeros
    write_case(out_dir, "04", [
        ("0", "0.0.0.0"),
        ("0000000", "0.000.00000"),
        ("0000000001", "1"),
        ("0000000000.00001", "0.000000000001"),
        ("0000000000.00000", "0000000000.00001"),
    ])

    # 05: single segment & near 10^9
    write_case(out_dir, "05", [
        ("999999999", "1000000000"),
        ("1000000000", "0001000000000"),
        ("1000000000.0.1", "1000000000.0.0"),
        ("0", "1000000000"),
        ("42", "42"),
    ])

    # 06: deep identical prefix differing at tail
    p6 = []
    base = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
    for delta in [-1, 0, 1]:
        a = ".".join(base + ["50"])
        b = ".".join(base + [str(50 + delta)])
        p6.append((a, b))
    p6.append((".".join(["0"] * 20), ".".join(["0"] * 19 + ["1"])))
    p6.append((".".join(["0"] * 19 + ["1"]), ".".join(["0"] * 20)))
    write_case(out_dir, "06", p6)

    # 07: symmetry pairs
    raw7 = [
        ("1.2.3", "1.2.4"),
        ("1.02.003", "1.2.3.0.0"),
        ("0.0.1", "0.0.0.999"),
        ("3.14.159", "3.14.15"),
        ("7.0.0", "7"),
    ]
    p7 = []
    for a, b in raw7:
        p7.append((a, b))
        p7.append((b, a))
    write_case(out_dir, "07", p7)

    # 08: medium T=500
    def rand_ver(min_segs: int, max_segs: int, max_val: int) -> str:
        k = rng.randint(min_segs, max_segs)
        segs = []
        for _ in range(k):
            v = rng.randint(0, max_val)
            lz = "0" * rng.randint(0, 2)
            segs.append(lz + str(v))
        return ".".join(segs)

    p8 = []
    for _ in range(500):
        a = rand_ver(1, 6, 50)
        if rng.random() < 0.35:
            # construct equal with leading/trailing zeros
            parts = [str(int(x)) for x in a.split(".")]
            parts = ["0" * rng.randint(0, 3) + x for x in parts]
            parts.extend(["0"] * rng.randint(0, 3))
            b = ".".join(parts)
        else:
            b = rand_ver(1, 6, 50)
        p8.append((a, b))
    write_case(out_dir, "08", p8)

    # 09: long versions with leading/trailing zeros T=1000
    p9 = []
    for i in range(1000):
        k = rng.randint(6, 12)
        nums = [rng.randint(0, 1000) for _ in range(k)]
        a = ".".join(("0" * rng.randint(0, 2)) + str(x) for x in nums)
        b_nums = list(nums)
        mode = i % 3
        if mode == 0:
            b_nums.extend([0] * rng.randint(0, 4))
        elif mode == 1:
            pos = rng.randint(0, k - 1)
            b_nums[pos] += rng.choice([-1, 1]) if b_nums[pos] > 0 else 1
        else:
            b_nums.append(rng.randint(1, 5))
        b = ".".join(("0" * rng.randint(0, 2)) + str(x) for x in b_nums)
        p9.append((a, b))
    write_case(out_dir, "09", p9)

    # 10: stress T=3000 (~120KB)
    p10 = []
    for i in range(3000):
        k = rng.randint(3, 6)
        nums = [rng.randint(0, 1000000) for _ in range(k)]
        a = ".".join(str(x) for x in nums)
        b_nums = list(nums)
        r = i % 4
        if r == 0:
            b_nums.extend([0, 0])
        elif r == 1:
            b_nums[-1] += 1
        elif r == 2 and b_nums[-1] > 0:
            b_nums[-1] -= 1
        else:
            b_nums[0] = rng.randint(0, 1000000)
        b = ".".join(("0" if i % 5 == 0 else "") + str(x) for x in b_nums)
        p10.append((a, b))
    write_case(out_dir, "10", p10)


if __name__ == "__main__":
    main()
