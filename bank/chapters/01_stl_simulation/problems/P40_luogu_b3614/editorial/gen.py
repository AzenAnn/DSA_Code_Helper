import os
import random
import sys


def write_case(out_dir: str, cid: str, groups: list[list[str]]) -> None:
    lines = [str(len(groups))]
    for ops in groups:
        lines.append(str(len(ops)))
        lines.extend(ops)
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260140)
    U64_MAX = (1 << 64) - 1

    # 01: Luogu sample
    write_case(out_dir, "01", [
        ["push 2", "query", "size", "pop", "query"],
        ["pop", "query", "size"],
    ])

    # 02: uint64 extremes
    write_case(out_dir, "02", [[
        "push 0",
        "query",
        f"push {(1 << 63) - 1}",
        "query",
        f"push {1 << 63}",
        "query",
        f"push {U64_MAX}",
        "query",
        "size",
        "pop",
        "query",
        "pop",
        "query",
        "pop",
        "query",
        "pop",
        "query",
        "pop",
    ]])

    # 03: T=5 dirty leftover check
    groups03 = []
    for g in range(5):
        ops = ["query", "size", "pop"]
        for k in range(1, 10):
            ops.append(f"push {g * 100 + k}")
        ops.extend(["query", "size"])  # intentionally leave items on stack!
        groups03.append(ops)
    write_case(out_dir, "03", groups03)

    # 04: empty recovery
    ops04 = ["pop", "query", "pop", "size", "query"] * 5 + [
        "push 999", "size", "query", "pop", "pop", "query", "push 12345678901234567890", "query", "size"
    ]
    write_case(out_dir, "04", [ops04])

    # 05: deep LIFO check
    ops05 = [f"push {i * 1000000000000 + 7}" for i in range(1, 501)]
    ops05.append("size")
    for _ in range(500):
        ops05.append("query")
        ops05.append("pop")
    ops05.extend(["size", "query", "pop"])
    write_case(out_dir, "05", [ops05])

    # 06: 0/1 oscillation
    ops06 = []
    for i in range(400):
        ops06.extend([f"push {i}", "query", "size", "pop", "query", "pop"])
    write_case(out_dir, "06", [ops06])

    # 07: query-only group + push-only group + mixed group
    write_case(out_dir, "07", [
        ["query", "pop", "size"] * 100,
        [f"push {i}" for i in range(300)],
        ["size", "query", "push 1", "query", "pop", "size"],
    ])

    # 08: single large group n=10000
    ops08 = []
    for _ in range(10000):
        r = rng.random()
        if r < 0.45:
            ops08.append(f"push {rng.randint(0, 10**9)}")
        elif r < 0.70:
            ops08.append("pop")
        elif r < 0.88:
            ops08.append("query")
        else:
            ops08.append("size")
    write_case(out_dir, "08", [ops08])

    # 09: T=5 with uint64 values (total ~11000 ops, <= 170 KB)
    groups09 = []
    for _ in range(5):
        ops = []
        for _ in range(2200):
            r = rng.random()
            if r < 0.42:
                ops.append(f"push {rng.randint(0, U64_MAX)}")
            elif r < 0.68:
                ops.append("pop")
            elif r < 0.86:
                ops.append("query")
            else:
                ops.append("size")
        groups09.append(ops)
    write_case(out_dir, "09", groups09)

    # 10: T=3 total 13000 ops (<= 185 KB)
    groups10 = []
    for g in range(3):
        ops = []
        for i in range(4333):
            if i < 1500 and g == 0:
                ops.append(f"push {rng.randint(0, 10**12)}")
            else:
                r = rng.random()
                if r < 0.42:
                    ops.append(f"push {rng.randint(0, 10**12)}")
                elif r < 0.70:
                    ops.append("pop")
                elif r < 0.88:
                    ops.append("query")
                else:
                    ops.append("size")
        groups10.append(ops)
    write_case(out_dir, "10", groups10)


if __name__ == "__main__":
    main()
