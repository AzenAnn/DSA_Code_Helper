import os
import random
import sys


def gen_complete(rng: random.Random, n: int, pad_full: bool = False) -> str:
    if n == 0:
        return "#\n"
    vals = [str(rng.randint(1, 999)) for _ in range(n)]
    if pad_full:
        p = 1
        while p - 1 < n:
            p <<= 1
        vals.extend(["#"] * (p - 1 - n))
    return " ".join(vals) + "\n"


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260614)

    cases = [
        ("01", "1 2 3 4 5 6\n"),
        ("02", "#\n"),
        ("03", "1\n"),
        ("04", "1 2 3 4 5 # #\n"),
        ("05", gen_complete(rng, 63, False)),
        ("06", gen_complete(rng, 256, True)),
        ("07", gen_complete(rng, 1022, True)),
        ("08", gen_complete(rng, 6144, False)),
        ("09", gen_complete(rng, 16383, False)),
        ("10", gen_complete(rng, 25000, False)),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
