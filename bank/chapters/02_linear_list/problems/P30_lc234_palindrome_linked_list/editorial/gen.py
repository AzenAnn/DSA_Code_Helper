import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    lines = [str(len(arr))]
    if arr:
        lines.append(" ".join(str(x) for x in arr))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260230)

    write_case(out_dir, "01", [1, 2, 2, 1])
    write_case(out_dir, "02", [])
    write_case(out_dir, "03", [1, 2])
    write_case(out_dir, "04", [1, 2, 3, 2, 1])
    write_case(out_dir, "05", [1, 2, 3, 4, 3, 2, 9])
    write_case(out_dir, "06", [1, 2, 3, 4, 5, 3, 2, 1])
    write_case(out_dir, "07", [-1000000000, -1, 0, 1000000000, 0, -1, -1000000000])

    half08 = [rng.randint(-10000, 10000) for _ in range(1000)]
    write_case(out_dir, "08", half08 + [777] + half08[::-1])

    half09 = [rng.randint(-1000000000, 1000000000) for _ in range(7500)]
    a09 = half09 + half09[::-1]
    a09[7499] ^= 1  # single mismatch near center
    write_case(out_dir, "09", a09)

    half10 = [rng.randint(-9999, 9999) for _ in range(12500)]
    write_case(out_dir, "10", half10 + half10[::-1])


if __name__ == "__main__":
    main()
