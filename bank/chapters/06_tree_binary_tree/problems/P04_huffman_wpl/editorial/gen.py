import os
import random
import sys


def format_case(arr) -> str:
    return f"{len(arr)}\n{' '.join(map(str, arr))}\n"


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260604)

    cases = [
        ("01", format_case([5, 7, 2, 4])),
        ("02", format_case([1000000000])),
        ("03", format_case([1000000000] * 100)),
        ("04", format_case([rng.randint(1, 1000000000) for _ in range(100000)])),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
