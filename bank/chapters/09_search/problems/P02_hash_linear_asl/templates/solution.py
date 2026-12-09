# @ds-problem: 09_search/P02_hash_linear_asl
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    p = int(data[1])
    n = int(data[2])
    keys = [int(x) for x in data[3 : 3 + n]]

    # TODO:
    # 1. 使用 H(key) = key % p 与线性探测 (d + i) % m 建表
    # 2. 第 1 行输出 0..m-1 各槽位（空槽输出 '-'）
    # 3. 第 2 行输出保留 2 位小数的 ASL_succ 和 ASL_fail（失败分母为 p）
    _ = (m, p, keys)


if __name__ == "__main__":
    main()
