import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260007)

    write_case(out_dir, "01", [2, 5, 6, 9, 10])
    write_case(out_dir, "02", [7, 5, 6, 8, 3])
    write_case(out_dir, "03", [3, 3])
    write_case(out_dir, "04", [1000000000] * 10)
    write_case(out_dir, "05", [999999937, 500000000, 1, 42, 888888888])

    c06 = [123456 * rng.randint(2, 7999) for _ in range(98)]
    c06.extend([123456, 123456 * 8000])
    rng.shuffle(c06)
    write_case(out_dir, "06", c06)

    # F_43 = 433494437, F_44 = 701408733
    c07 = [rng.randint(433494438, 701408732) for _ in range(50)]
    c07.extend([433494437, 701408733])
    rng.shuffle(c07)
    write_case(out_dir, "07", c07)

    c08 = [1000000 - i * 12 for i in range(5000)]
    write_case(out_dir, "08", c08)

    g = 360360
    c09 = [g * rng.randint(20, 2700) for _ in range(9998)]
    c09.extend([g * 19, g * 2771])
    rng.shuffle(c09)
    write_case(out_dir, "09", c09)

    c10 = [rng.randint(200000000, 900000000) for _ in range(14998)]
    c10.extend([147483648, 995514624])
    rng.shuffle(c10)
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
