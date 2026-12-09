import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260144)

    # 01: Luogu sample
    write_case(out_dir, "01", [1, 2, 9])

    # 02: n=1 boundary
    write_case(out_dir, "02", [12345])

    # 03: small equal piles
    write_case(out_dir, "03", [10, 10, 10, 10, 10])

    # 04: anti-naive-sort (4+4=8, then 5+6=11, then 8+11=19 => 38, NOT 4+4=8,8+5=13,13+6=19 => 40!)
    write_case(out_dir, "04", [6, 4, 5, 4])

    # 05: power-of-two equal weights (256 piles of 100)
    write_case(out_dir, "05", [100] * 256)

    # 06: exponential / Fibonacci-like skewed weights
    fib = [1, 1]
    while fib[-1] + fib[-2] <= 20000:
        fib.append(fib[-1] + fib[-2])
    rng.shuffle(fib)
    write_case(out_dir, "06", fib)

    # 07: 32-bit int overflow check (10000 piles of 20000 -> WPL > 2.66 * 10^9)
    write_case(out_dir, "07", [20000] * 10000)

    # 08: descending order n=10000
    write_case(out_dir, "08", [20000 - i for i in range(10000)])

    # 09: narrow repeated weights n=15000
    write_case(out_dir, "09", [rng.randint(1, 50) for _ in range(15000)])

    # 10: large random n=20000 (<= 125 KB)
    write_case(out_dir, "10", [rng.randint(1, 20000) for _ in range(20000)])


if __name__ == "__main__":
    main()
