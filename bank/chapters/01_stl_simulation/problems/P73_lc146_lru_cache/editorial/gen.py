import os
import random
import sys


def write_case(out_dir: str, cid: str, cap: int, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{cap} {len(ops)}\n")
        f.write("\n".join(ops) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260173)

    # 01: 力扣经典样例
    write_case(
        out_dir,
        "01",
        2,
        [
            "put 1 1", "put 2 2", "get 1", "put 3 3", "get 2",
            "put 4 4", "get 1", "get 3", "get 4",
        ],
    )

    # 02: 容量 cap=1 极端边界与覆盖更新
    write_case(
        out_dir,
        "02",
        1,
        [
            "get 0", "put 0 100", "get 0", "put 0 200", "get 0",
            "put 1 300", "get 0", "get 1", "put 2 0", "get 1", "get 2",
        ],
    )

    # 03: put 已存在键必须刷新活跃度（防错误淘汰）
    write_case(
        out_dir,
        "03",
        2,
        [
            "put 1 10", "put 2 20", "put 1 15", "put 3 30",
            "get 2", "get 1", "get 3", "put 4 40", "get 1", "get 3", "get 4",
        ],
    )

    # 04: 区分 FIFO 与 LRU（连续 get 刷新最早插入的键）
    write_case(
        out_dir,
        "04",
        3,
        [
            "put 10 1", "put 20 2", "put 30 3",
            "get 10", "put 40 4",
            "get 20", "get 10", "get 30", "get 40",
            "put 50 5", "get 30", "get 10", "get 40", "get 50",
        ],
    )

    # 05: 大值域 10^9 与键 0、键 10^5 边界
    write_case(
        out_dir,
        "05",
        3,
        [
            "put 0 1000000000", "put 100000 0", "put 50000 999999999",
            "get 0", "put 1 123456789", "get 100000", "get 0", "get 50000", "get 1",
        ],
    )

    # 06: 缓存永不满（cap >= 总插入键数）
    ops06 = []
    for k in range(50):
        ops06.append(f"put {k} {k * 10 + 1}")
    for k in range(50):
        ops06.append(f"put {k} {k * 100 + 2}")
    for k in range(60):
        ops06.append(f"get {k}")
    write_case(out_dir, "06", 100, ops06)

    # 07: 周期 cap+1 颠簸淘汰（100% miss）
    ops07 = []
    cap07 = 20
    for i in range(600):
        k = i % (cap07 + 1)
        ops07.append(f"get {k}")
        ops07.append(f"put {k} {i}")
    write_case(out_dir, "07", cap07, ops07)

    # 08: 中等规模热点局部性访问（cap=50, q=3000）
    ops08 = []
    for i in range(3000):
        k = rng.randint(0, 35) if rng.random() < 0.7 else rng.randint(0, 120)
        if rng.random() < 0.45:
            ops08.append(f"put {k} {rng.randint(0, 100000)}")
        else:
            ops08.append(f"get {k}")
    write_case(out_dir, "08", 50, ops08)

    # 09: 较大规模混合操作（cap=300, q=8000）
    ops09 = []
    for _ in range(8000):
        k = rng.randint(0, 600)
        if rng.random() < 0.5:
            ops09.append(f"put {k} {rng.randint(0, 1000000)}")
        else:
            ops09.append(f"get {k}")
    write_case(out_dir, "09", 300, ops09)

    # 10: 极限性能压测（cap=1000, q=11000，卡 O(q*cap) 暴力扫描，文件 <= 180KB）
    ops10 = []
    for i in range(11000):
        k = rng.randint(0, 1500)
        if i < 1200 or rng.random() < 0.5:
            ops10.append(f"put {k} {rng.randint(0, 1000000)}")
        else:
            ops10.append(f"get {k}")
    write_case(out_dir, "10", 1000, ops10)


if __name__ == "__main__":
    main()
