import os
import random
import sys


def write_case(out_dir: str, cid: str, line: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(line + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260411)
    alnum = "abcdefghijklmnopqrstuvwxyz0123456789"
    noise = " ,.!?;:-_@#()[]{}'\""

    write_case(out_dir, "01", "A man, a plan, a canal: Panama")
    write_case(out_dir, "02", "race a car")
    write_case(out_dir, "03", "   ,,, ::: --- !!!   ")
    write_case(out_dir, "04", "0P")
    write_case(out_dir, "05", "1234567890987654321")
    write_case(out_dir, "06", "!!!@@@###   a   $$$%%%^^^")
    write_case(out_dir, "07", "AbCdEfGgFeDcBa")

    # 08: large palindrome with random noise & mixed case (~120KB)
    half8 = [rng.choice(alnum) for _ in range(45000)]
    full8 = half8 + half8[::-1]
    out8 = []
    for ch in full8:
        if rng.random() < 0.3:
            out8.append(rng.choice(noise))
        out8.append(ch.upper() if rng.random() < 0.5 else ch)
    write_case(out_dir, "08", "".join(out8))

    # 09: large near-palindrome mismatching only in the middle (~160KB)
    half9 = [rng.choice(alnum) for _ in range(79999)]
    full9 = half9 + ["a", "b"] + half9[::-1]
    write_case(out_dir, "09", "".join(c.upper() if rng.random() < 0.5 else c for c in full9))

    # 10: 180KB mixed-case alphanumeric palindrome
    half10 = [rng.choice(alnum) for _ in range(90000)]
    full10 = half10 + half10[::-1]
    write_case(out_dir, "10", "".join(c.upper() if rng.random() < 0.5 else c for c in full10))


if __name__ == "__main__":
    main()
