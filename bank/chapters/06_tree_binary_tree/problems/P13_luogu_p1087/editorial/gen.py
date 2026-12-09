import os
import random
import sys


def fmt(n: int, s: str) -> str:
    assert len(s) == (1 << n)
    return f"{n}\n{s}\n"


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260613)

    c01 = fmt(3, "10001011")
    c02 = fmt(0, "0")
    c03 = fmt(0, "1")
    c04 = fmt(1, "01")
    c05 = fmt(6, "0" * 64)
    c06 = fmt(6, "1" * 64)
    c07 = fmt(8, "01" * 128)
    c08 = fmt(9, "0" * 256 + "1" * 256)
    s09 = ["0"] * 1024
    s09[777] = "1"
    c09 = fmt(10, "".join(s09))
    c10 = fmt(10, "".join(rng.choice("01") for _ in range(1024)))

    cases = [
        ("01", c01), ("02", c02), ("03", c03), ("04", c04), ("05", c05),
        ("06", c06), ("07", c07), ("08", c08), ("09", c09), ("10", c10),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
