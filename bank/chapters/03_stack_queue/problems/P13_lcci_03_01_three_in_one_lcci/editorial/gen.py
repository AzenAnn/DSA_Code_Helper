#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, cap: int, ops: list) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{cap} {len(ops)}\n")
        for op in ops:
            f.write(op + "\n")


def main() -> None:
    rng = random.Random(20240313)

    write_case(1, 1, [
        "push 0 1", "push 0 2", "pop 0", "pop 0", "pop 0", "isEmpty 0"
    ])
    write_case(2, 2, [
        "push 0 1", "push 0 2", "push 0 3",
        "pop 0", "pop 0", "pop 0", "peek 0",
        "push 1 10", "push 2 20", "peek 1", "peek 2", "isEmpty 1", "isEmpty 0"
    ])
    write_case(3, 0, [
        "push 0 5", "push 1 6", "push 2 7",
        "isEmpty 0", "isEmpty 1", "isEmpty 2",
        "pop 0", "peek 1", "pop 2"
    ])

    # Case 4: fill all 3 stacks and verify no cross-stack contamination
    ops4 = []
    for s in range(3):
        for i in range(15):
            ops4.append(f"push {s} {s * 100 + i}")
    for s in range(3):
        ops4.append(f"isEmpty {s}")
        for _ in range(12):
            ops4.append(f"peek {s}")
            ops4.append(f"pop {s}")
        ops4.append(f"isEmpty {s}")
    write_case(4, 10, ops4)

    # Case 5: frequent overflow / underflow
    ops5 = []
    for _ in range(300):
        s = rng.randint(0, 2)
        t = rng.random()
        if t < 0.45:
            ops5.append(f"push {s} {rng.randint(0, 50)}")
        elif t < 0.75:
            ops5.append(f"pop {s}")
        elif t < 0.90:
            ops5.append(f"peek {s}")
        else:
            ops5.append(f"isEmpty {s}")
    write_case(5, 3, ops5)

    # Case 6: boundary values 0 and 10^9
    ops6 = [
        "push 0 0", "push 0 1000000000", "push 1 1000000000", "push 2 0",
        "peek 0", "pop 0", "peek 0", "pop 0", "pop 0",
        "pop 1", "isEmpty 1", "peek 2", "pop 2", "isEmpty 2"
    ]
    write_case(6, 5, ops6)

    def gen_random(q: int, cap: int, max_v: int = 100000) -> list:
        ops = []
        for _ in range(q):
            s = rng.randint(0, 2)
            r = rng.random()
            if r < 0.50:
                ops.append(f"push {s} {rng.randint(0, max_v)}")
            elif r < 0.78:
                ops.append(f"pop {s}")
            elif r < 0.92:
                ops.append(f"peek {s}")
            else:
                ops.append(f"isEmpty {s}")
        return ops

    write_case(7, 100, gen_random(1000, 100))
    write_case(8, 5, gen_random(6000, 5, 999))

    ops9 = []
    for s in range(3):
        for i in range(2000):
            ops9.append(f"push {s} {i}")
    for s in range(3):
        for _ in range(2000):
            ops9.append(f"pop {s}")
    write_case(9, 2500, ops9)

    write_case(10, 5000, gen_random(15000, 5000, 99999))


if __name__ == "__main__":
    main()
