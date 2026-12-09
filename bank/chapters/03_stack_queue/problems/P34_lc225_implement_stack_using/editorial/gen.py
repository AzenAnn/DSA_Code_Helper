import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n")
        f.write("\n".join(ops) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260334)

    write_case(out_dir, "01", ["push 1", "push 2", "top", "pop", "empty", "pop"])
    write_case(out_dir, "02", ["empty", "top", "pop", "empty", "pop"])
    write_case(out_dir, "03", ["push 7", "top", "empty", "pop", "empty", "top", "push -7", "pop", "empty"])
    write_case(out_dir, "04", ["push -1000000000", "push 0", "push 1000000000", "top", "pop", "top", "pop", "pop", "pop"])
    write_case(out_dir, "05", ["push 1", "push 2", "pop", "pop", "empty", "push 3", "push 4", "push 5", "top", "pop", "pop", "top"])

    c06 = []
    for _ in range(300):
        r = rng.random()
        if r < 0.45:
            c06.append(f"push {rng.randint(-500, 500)}")
        elif r < 0.72:
            c06.append("pop")
        elif r < 0.90:
            c06.append("top")
        else:
            c06.append("empty")
    write_case(out_dir, "06", c06)

    c07 = [f"push {i}" for i in range(1, 501)] + ["pop" for _ in range(500)]
    write_case(out_dir, "07", c07)

    c08 = []
    for _ in range(2500):
        r = rng.random()
        if r < 0.52:
            c08.append(f"push {rng.randint(-100000, 100000)}")
        elif r < 0.80:
            c08.append("pop")
        elif r < 0.94:
            c08.append("top")
        else:
            c08.append("empty")
    write_case(out_dir, "08", c08)

    c09 = []
    for i in range(2000):
        c09.append(f"push {i}")
        c09.append("top")
    write_case(out_dir, "09", c09)

    c10 = [f"push {rng.randint(-1000000, 1000000)}" for _ in range(2500)]
    for _ in range(2500):
        r = rng.random()
        if r < 0.35:
            c10.append(f"push {rng.randint(-1000000, 1000000)}")
        elif r < 0.80:
            c10.append("pop")
        elif r < 0.95:
            c10.append("top")
        else:
            c10.append("empty")
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
