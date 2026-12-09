import os
import random
import sys


def write_ops(out_dir: str, cid: str, ops: list[str]) -> None:
    lines = [str(len(ops))] + ops
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260222)

    # 01: basic sample-like flow
    write_ops(out_dir, "01", [
        "addAtHead 1",
        "addAtTail 3",
        "addAtIndex 1 2",
        "get 1",
        "deleteAtIndex 1",
        "get 1",
        "get 5",
    ])

    # 02: empty list & negative/out-of-range index
    write_ops(out_dir, "02", [
        "get 0",
        "get -1",
        "deleteAtIndex 0",
        "deleteAtIndex -5",
        "addAtIndex 1 100",
        "get 0",
        "addAtIndex -10 10",
        "addAtIndex 1 20",
        "addAtIndex 5 99",
        "get 0",
        "get 1",
        "get 2",
    ])

    # 03: single-node repeated insert & delete to empty
    write_ops(out_dir, "03", [
        "addAtHead 42",
        "get 0",
        "deleteAtIndex 0",
        "get 0",
        "addAtTail 77",
        "get 0",
        "deleteAtIndex 1",
        "deleteAtIndex 0",
        "get 0",
        "addAtIndex 0 99",
        "get 0",
    ])

    # 04: pure addAtHead build & verify
    ops04 = [f"addAtHead {i}" for i in range(1, 51)]
    ops04 += [f"get {i}" for i in [0, 1, 24, 49, 50, -1]]
    write_ops(out_dir, "04", ops04)

    # 05: pure addAtTail build & reverse delete
    ops05 = [f"addAtTail {i * 3}" for i in range(50)]
    ops05 += ["get 0", "get 25", "get 49"]
    for i in range(49, -1, -1):
        ops05.append(f"deleteAtIndex {i}")
    ops05 += ["get 0", "addAtTail 7", "get 0"]
    write_ops(out_dir, "05", ops05)

    # 06: addAtIndex at head/mid/tail + deletes
    ops06 = []
    sz = 0
    for i in range(1, 121):
        if i % 3 == 0:
            idx = 0
        elif i % 3 == 1:
            idx = sz
        else:
            idx = sz // 2
        ops06.append(f"addAtIndex {idx} {i}")
        sz += 1
        if i % 10 == 0:
            ops06.append(f"get {sz // 2}")
    for _ in range(40):
        idx = rng.randint(0, sz - 1)
        ops06.append(f"deleteAtIndex {idx}")
        sz -= 1
    ops06 += ["get 0", f"get {sz // 2}", f"get {sz - 1}", f"get {sz}"]
    write_ops(out_dir, "06", ops06)

    # 07: negatives and 32-bit extreme values
    write_ops(out_dir, "07", [
        "addAtHead -1000000000",
        "addAtTail 1000000000",
        "addAtIndex 1 0",
        "addAtIndex -100000 -999999999",
        "addAtIndex 4 999999999",
        "addAtIndex 100000 123",
        "get 0",
        "get 1",
        "get 2",
        "get 3",
        "get 4",
        "get 5",
        "deleteAtIndex 2",
        "get 2",
    ])

    # 08: clear list repeatedly & rebuild
    ops08 = []
    for r in range(15):
        k = 20 + r
        for j in range(k):
            if j % 2 == 0:
                ops08.append(f"addAtHead {r * 100 + j}")
            else:
                ops08.append(f"addAtTail {r * 100 + j}")
        ops08.append("get 0")
        ops08.append(f"get {k - 1}")
        for _ in range(k):
            ops08.append("deleteAtIndex 0")
        ops08.append("deleteAtIndex 0")
        ops08.append("get 0")
    write_ops(out_dir, "08", ops08)

    # 09: medium random mix (q=1500)
    ops09 = []
    sz = 0
    for _ in range(1500):
        r = rng.random()
        if r < 0.22:
            ops09.append(f"addAtHead {rng.randint(-100000, 100000)}")
            sz += 1
        elif r < 0.44:
            ops09.append(f"addAtTail {rng.randint(-100000, 100000)}")
            sz += 1
        elif r < 0.66:
            idx = rng.randint(-3, sz + 3)
            ops09.append(f"addAtIndex {idx} {rng.randint(-100000, 100000)}")
            if idx <= sz:
                sz += 1
        elif r < 0.80:
            idx = rng.randint(-2, sz + 2)
            ops09.append(f"deleteAtIndex {idx}")
            if 0 <= idx < sz:
                sz -= 1
        else:
            idx = rng.randint(-2, sz + 2)
            ops09.append(f"get {idx}")
    write_ops(out_dir, "09", ops09)

    # 10: large stress test (q=5000, ~75KB)
    ops10 = []
    sz = 0
    for _ in range(5000):
        r = rng.random()
        if r < 0.25:
            ops10.append(f"addAtHead {rng.randint(-1000000000, 1000000000)}")
            sz += 1
        elif r < 0.50:
            ops10.append(f"addAtTail {rng.randint(-1000000000, 1000000000)}")
            sz += 1
        elif r < 0.72:
            idx = rng.randint(-2, sz + 2)
            ops10.append(f"addAtIndex {idx} {rng.randint(-1000000000, 1000000000)}")
            if idx <= sz:
                sz += 1
        elif r < 0.85:
            idx = rng.randint(-2, sz + 2)
            ops10.append(f"deleteAtIndex {idx}")
            if 0 <= idx < sz:
                sz -= 1
        else:
            idx = rng.randint(-1, sz + 1)
            ops10.append(f"get {idx}")
    write_ops(out_dir, "10", ops10)


if __name__ == "__main__":
    main()
