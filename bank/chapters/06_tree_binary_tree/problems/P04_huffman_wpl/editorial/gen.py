import os
import random
import sys


def format_case(arr) -> str:
    return f"{len(arr)}\n{' '.join(map(str, arr))}\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260604)

    # 05: Fibonacci sequence up to 10^9
    fib = [1, 1]
    while fib[-1] + fib[-2] <= 1_000_000_000:
        fib.append(fib[-1] + fib[-2])

    cases = [
        ("01", [5, 7, 2, 4]),
        ("02", [1000000000]),
        ("03", [100] * 16),
        ("04", [1000000000] * 100),
        ("05", fib),
        ("06", [1000000000] + [1] * 5000),
        ("07", [1 << (i % 20) for i in range(4096)]),
        ("08", [rng.randint(900_000_000, 1_000_000_000) for _ in range(10000)]),
        ("09", [rng.randint(1, 1_000_000_000) for _ in range(22000)]),
        ("10", [rng.randint(1, 999) for _ in range(55000)]),
    ]
    for cid, arr in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(format_case(arr))


if __name__ == "__main__":
    main()
