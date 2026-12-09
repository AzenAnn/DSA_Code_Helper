import os
import random
import sys


def write_case(out_dir: str, cid: str, expr: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(expr + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260320)

    write_case(out_dir, "01", "1+1*3+4")
    write_case(out_dir, "02", "1+1000000003*1")
    write_case(out_dir, "03", "2500*4+9999+1")
    write_case(out_dir, "04", "2147483647")
    write_case(out_dir, "05", "12345*0*67890+9999*9999+0*123+5")
    write_case(out_dir, "06", "*".join(["9999"] * 200))
    write_case(out_dir, "07", "+".join(str(rng.randint(1, 2000000000)) for _ in range(500)))

    # Case 08: ~10 KB random
    parts8 = [str(rng.randint(0, 1000000))]
    for _ in range(1500):
        parts8.append(rng.choice(["+", "*"]))
        parts8.append(str(rng.randint(0, 1000000)))
    write_case(out_dir, "08", "".join(parts8))

    # Case 09: ~120 KB dense multiplications
    parts9 = [str(rng.randint(1, 99999))]
    for _ in range(20000):
        parts9.append("*" if rng.random() < 0.85 else "+")
        parts9.append(str(rng.randint(1, 99999)))
    write_case(out_dir, "09", "".join(parts9))

    # Case 10: ~190 KB large mixed
    parts10 = [str(rng.randint(0, 999999))]
    for _ in range(28000):
        parts10.append(rng.choice(["+", "*"]))
        parts10.append(str(rng.randint(0, 999999)))
    write_case(out_dir, "10", "".join(parts10))


if __name__ == "__main__":
    main()
