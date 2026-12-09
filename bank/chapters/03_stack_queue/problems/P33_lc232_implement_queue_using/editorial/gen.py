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
    rng = random.Random(20260333)

    write_case(out_dir, "01", ["push 1", "push 2", "peek", "pop", "empty", "pop"])
    write_case(out_dir, "02", ["empty", "peek", "pop", "empty", "pop"])
    write_case(out_dir, "03", ["push 42", "empty", "peek", "pop", "empty", "pop", "push 99", "pop", "empty"])
    write_case(out_dir, "04", ["push -1000000000", "push 0", "push 1000000000", "peek", "pop", "pop", "peek", "pop", "pop"])

    c05 = ["push 1", "push 2", "push 3", "pop", "push 4", "push 5", "pop", "pop", "pop", "empty", "pop", "empty", "push 10", "peek", "pop"]
    write_case(out_dir, "05", c05)

    c06 = []
    for _ in range(500):
        r = rng.random()
        if r < 0.45:
            c06.append(f"push {rng.randint(-1000, 1000)}")
        elif r < 0.72:
            c06.append("pop")
        elif r < 0.90:
            c06.append("peek")
        else:
            c06.append("empty")
    write_case(out_dir, "06", c06)

    c07 = [f"push {i}" for i in range(1, 701)]
    for i in range(1, 651):
        c07.append("peek" if i % 3 == 0 else "pop")
        if i % 4 == 0:
            c07.append(f"push {10000 + i}")
    while len(c07) < 2000:
        c07.append("pop" if rng.random() < 0.7 else "empty")
    write_case(out_dir, "07", c07[:2000])

    c08 = [f"push {i}" for i in range(6000)]
    for i in range(6000):
        c08.append("peek" if i % 2 == 0 else "pop")
    write_case(out_dir, "08", c08)

    c09 = []
    for i in range(7500):
        c09.append(f"push {i}")
        c09.append("peek")
    write_case(out_dir, "09", c09)

    c10 = []
    for _ in range(18000):
        r = rng.random()
        if r < 0.50:
            c10.append(f"push {rng.randint(-100000, 100000)}")
        elif r < 0.80:
            c10.append("pop")
        elif r < 0.94:
            c10.append("peek")
        else:
            c10.append("empty")
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
