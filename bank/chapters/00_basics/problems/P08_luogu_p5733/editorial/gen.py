import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, text: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(text + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260008)

    write_case(out_dir, "01", "Luogu4!")
    write_case(out_dir, "02", "azAZ")
    write_case(out_dir, "03", "m")
    write_case(out_dir, "04", "HELLO_2026!@#$%^&*()[]{}<>?/|~")
    write_case(out_dir, "05", string.ascii_lowercase)
    write_case(out_dir, "06", "`a{z@A[Z|}~_-+=09!?:;.,")

    alphabet = string.ascii_letters + string.digits + "!@#$%^&*()-_=+[]{};:,.<>?/`~"
    write_case(out_dir, "07", "".join(rng.choice(alphabet) for _ in range(100)))
    write_case(out_dir, "08", "".join(rng.choice(alphabet) for _ in range(5000)))

    edge_pool = string.ascii_lowercase + "`{|}~@[]"
    write_case(out_dir, "09", "".join(rng.choice(edge_pool) for _ in range(50000)))
    write_case(out_dir, "10", "".join(rng.choice(alphabet) for _ in range(100000)))


if __name__ == "__main__":
    main()
