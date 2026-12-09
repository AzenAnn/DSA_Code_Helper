import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260117)

    write_case(out_dir, "01", [0, 0, 1, 1, 1, 2, 2, 3, 3, 4])
    write_case(out_dir, "02", [1, 1, 2])
    write_case(out_dir, "03", [])
    write_case(out_dir, "04", [-42])
    write_case(out_dir, "05", [5] * 20)
    write_case(out_dir, "06", list(range(-10, 11)))
    write_case(out_dir, "07", [-1000000000, -1000000000, -1, 0, 0, 0, 1, 1000000000, 1000000000])

    c08 = [i // 2 for i in range(6000)]
    write_case(out_dir, "08", c08)

    c09 = sorted(rng.randint(-50, 50) for _ in range(20000))
    write_case(out_dir, "09", c09)

    c10 = sorted(rng.randint(-5000, 5000) for _ in range(30000))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
