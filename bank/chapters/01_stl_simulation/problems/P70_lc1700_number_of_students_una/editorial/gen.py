import os
import random
import sys


def write_case(out_dir: str, cid: str, students: list[int], sandwiches: list[int]) -> None:
    assert len(students) == len(sandwiches)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(students)}\n")
        f.write(" ".join(map(str, students)) + "\n")
        f.write(" ".join(map(str, sandwiches)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260511)

    # 01: sample 1 -> 0
    write_case(out_dir, "01", [1, 1, 0, 0], [0, 1, 0, 1])

    # 02: sample 2 -> 3
    write_case(out_dir, "02", [1, 1, 1, 0, 0, 1], [1, 0, 0, 0, 1, 1])

    # 03: all unable to eat (first sandwich unwanted)
    write_case(out_dir, "03", [1, 1, 1, 1, 1], [0, 1, 1, 1, 1])

    # 04: n=1 mismatch
    write_case(out_dir, "04", [0], [1])

    # 05: only last student stuck
    write_case(out_dir, "05", [0, 1, 0, 1, 0, 1, 0], [1, 0, 1, 0, 1, 0, 1])

    # 06: all identical -> 0
    write_case(out_dir, "06", [1] * 20, [1] * 20)

    # 07: worst-case rotation pattern (000..0111..1 vs 101010..)
    st7 = [0] * 50 + [1] * 50
    sw7 = [1, 0] * 50
    write_case(out_dir, "07", st7, sw7)

    # 08: medium random n=500
    st8 = [rng.randint(0, 1) for _ in range(500)]
    sw8 = [rng.randint(0, 1) for _ in range(500)]
    write_case(out_dir, "08", st8, sw8)

    # 09: large worst-case rotation n=1500
    st9 = [0] * 750 + [1] * 750
    sw9 = [1] * 750 + [0] * 750
    write_case(out_dir, "09", st9, sw9)

    # 10: stress n=2000 with stuck in the middle
    st10 = [0] * 1000 + [1] * 1000
    rng.shuffle(st10)
    sw10 = [0] * 400 + [1] * 400 + [0] * 601 + [1] * 599
    write_case(out_dir, "10", st10, sw10)


if __name__ == "__main__":
    main()
