import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{k} {len(ops)}\n")
        f.write("\n".join(ops) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260142)

    # 01: LC example
    write_case(out_dir, "01", 3, [
        "insertLast 1", "insertLast 2", "insertFront 3", "insertFront 4",
        "getRear", "isFull", "deleteLast", "insertFront 4", "getFront"
    ])

    # 02: k=1 boundary
    write_case(out_dir, "02", 1, [
        "isEmpty", "isFull", "getFront", "getRear",
        "insertFront 7", "isEmpty", "isFull", "getFront", "getRear",
        "insertLast 8", "insertFront 9", "deleteLast",
        "isEmpty", "getFront", "insertLast 10", "getFront", "getRear", "deleteFront", "isEmpty"
    ])

    # 03: empty operations
    write_case(out_dir, "03", 5, [
        "isEmpty", "isFull", "deleteFront", "deleteLast", "getFront", "getRear",
        "insertFront 0", "getFront", "getRear", "deleteFront",
        "deleteFront", "deleteLast", "getFront", "getRear", "isEmpty"
    ])

    # 04: front wrap-around (insertFront + deleteLast)
    ops04 = []
    for i in range(200):
        ops04.append(f"insertFront {i}")
        if i % 3 == 0:
            ops04.extend(["getFront", "getRear"])
        if i >= 10:
            ops04.append("deleteLast")
    ops04.extend(["isFull", "isEmpty", "getFront", "getRear"])
    write_case(out_dir, "04", 12, ops04)

    # 05: rear wrap-around (insertLast + deleteFront)
    ops05 = []
    for i in range(200):
        ops05.append(f"insertLast {i * 10}")
        if i % 3 == 0:
            ops05.extend(["getFront", "getRear"])
        if i >= 10:
            ops05.append("deleteFront")
    ops05.extend(["isFull", "isEmpty", "getFront", "getRear"])
    write_case(out_dir, "05", 12, ops05)

    # 06: full queue rejection & integrity
    ops06 = [f"insertLast {i}" for i in range(1, 11)]
    ops06.extend(["isFull", "insertFront 999", "insertLast 888", "getFront", "getRear"])
    ops06.extend(["deleteFront", "insertFront 777", "getFront", "getRear", "deleteLast", "insertLast 666", "getFront", "getRear"])
    write_case(out_dir, "06", 10, ops06)

    # 07: zero & 10^6 values
    write_case(out_dir, "07", 4, [
        "insertFront 0", "getFront", "getRear", "insertLast 1000000", "insertFront 0", "insertLast 0",
        "isFull", "deleteFront", "getFront", "deleteLast", "getRear", "deleteLast", "deleteFront", "getFront", "getRear"
    ])

    def gen_random_ops(q: int) -> list[str]:
        ops = []
        for _ in range(q):
            r = rng.random()
            if r < 0.24:
                ops.append(f"insertFront {rng.randint(0, 1000000)}")
            elif r < 0.48:
                ops.append(f"insertLast {rng.randint(0, 1000000)}")
            elif r < 0.64:
                ops.append("deleteFront")
            elif r < 0.80:
                ops.append("deleteLast")
            elif r < 0.86:
                ops.append("getFront")
            elif r < 0.92:
                ops.append("getRear")
            elif r < 0.96:
                ops.append("isEmpty")
            else:
                ops.append("isFull")
        return ops

    # 08: small k=5, q=10000
    write_case(out_dir, "08", 5, gen_random_ops(10000))

    # 09: medium k=200, q=12000
    write_case(out_dir, "09", 200, gen_random_ops(12000))

    # 10: large k=2000, q=13000 (~185 KB)
    write_case(out_dir, "10", 2000, gen_random_ops(13000))


if __name__ == "__main__":
    main()
