import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, ops: list[str]) -> None:
    content = f"{k} {len(ops)}\n" + "\n".join(ops) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260306)

    # Case 01: basic sample
    write_case(out_dir, "01", 3, [
        "DEQUEUE",
        "FRONT",
        "ENQUEUE 10",
        "ENQUEUE 20",
        "ENQUEUE 30",
        "ENQUEUE 40",
        "REAR",
        "SIZE",
        "DEQUEUE",
        "ENQUEUE 40",
        "FRONT",
        "REAR",
    ])

    # Case 02: k = 1 boundary
    c2 = ["SIZE", "FRONT", "REAR", "DEQUEUE"]
    for i in range(1, 20):
        c2.extend([
            f"ENQUEUE {i * 10}",
            f"ENQUEUE {i * 10 + 1}",
            "SIZE",
            "FRONT",
            "REAR",
            "DEQUEUE",
            "DEQUEUE",
            "SIZE",
            "FRONT",
            "REAR",
        ])
    write_case(out_dir, "02", 1, c2)

    # Case 03: empty queue operations
    write_case(out_dir, "03", 5, [
        "FRONT",
        "REAR",
        "SIZE",
        "DEQUEUE",
        "DEQUEUE",
        "ENQUEUE 7",
        "FRONT",
        "REAR",
        "SIZE",
        "DEQUEUE",
        "FRONT",
        "REAR",
        "SIZE",
        "DEQUEUE",
    ])

    # Case 04: repeated full overflow & complete drain
    c4 = []
    for rnd in range(25):
        for j in range(12):
            c4.append(f"ENQUEUE {rnd * 100 + j}")
        c4.extend(["SIZE", "FRONT", "REAR"])
        for _ in range(12):
            c4.append("DEQUEUE")
        c4.extend(["SIZE", "FRONT", "REAR"])
    write_case(out_dir, "04", 10, c4)

    # Case 05: small k=5 heavy wrap-around
    c5 = []
    for i in range(500):
        c5.append(f"ENQUEUE {i}")
        if i % 2 == 0:
            c5.extend(["FRONT", "REAR", "SIZE"])
        if i >= 3:
            c5.append("DEQUEUE")
    write_case(out_dir, "05", 5, c5)

    # Case 06: zero and max 10^9 values
    c6 = [
        "ENQUEUE 0",
        "FRONT",
        "REAR",
        "SIZE",
        "ENQUEUE 1000000000",
        "FRONT",
        "REAR",
        "DEQUEUE",
        "FRONT",
        "REAR",
        "ENQUEUE 0",
        "REAR",
        "DEQUEUE",
        "FRONT",
        "REAR",
        "DEQUEUE",
        "FRONT",
        "REAR",
    ]
    write_case(out_dir, "06", 2, c6)

    # Case 07: medium capacity k=100 random
    c7 = []
    for _ in range(2500):
        r = rng.random()
        if r < 0.40:
            c7.append(f"ENQUEUE {rng.randint(0, 10**6)}")
        elif r < 0.72:
            c7.append("DEQUEUE")
        elif r < 0.82:
            c7.append("FRONT")
        elif r < 0.92:
            c7.append("REAR")
        else:
            c7.append("SIZE")
    write_case(out_dir, "07", 100, c7)

    # Case 08: large capacity k=5000 fill & drain
    c8 = []
    for i in range(5005):
        c8.append(f"ENQUEUE {i}")
    c8.extend(["SIZE", "FRONT", "REAR"])
    for _ in range(5005):
        c8.append("DEQUEUE")
    c8.extend(["SIZE", "FRONT", "REAR"])
    write_case(out_dir, "08", 5000, c8)

    # Case 09: dense mixed ops k=50, q=8000
    c9 = []
    for _ in range(8000):
        r = rng.random()
        if r < 0.38:
            c9.append(f"ENQUEUE {rng.randint(0, 10**9)}")
        elif r < 0.74:
            c9.append("DEQUEUE")
        elif r < 0.83:
            c9.append("FRONT")
        elif r < 0.92:
            c9.append("REAR")
        else:
            c9.append("SIZE")
    write_case(out_dir, "09", 50, c9)

    # Case 10: large stress test k=1000, q=15000 (< 200 KB)
    c10 = []
    for i in range(1500):
        c10.append(f"ENQUEUE {i}")
    for _ in range(13500):
        r = rng.random()
        if r < 0.38:
            c10.append(f"ENQUEUE {rng.randint(0, 10**9)}")
        elif r < 0.74:
            c10.append("DEQUEUE")
        elif r < 0.83:
            c10.append("FRONT")
        elif r < 0.92:
            c10.append("REAR")
        else:
            c10.append("SIZE")
    write_case(out_dir, "10", 1000, c10)


if __name__ == "__main__":
    main()
