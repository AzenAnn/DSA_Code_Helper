# @ds-problem: 09_search/P07_longest_consecutive_hash
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(v) for v in data[1 : 1 + n]]

    # TODO: 使用哈希集合 O(n) 求出最长连续整数序列长度并输出
    _ = a


if __name__ == "__main__":
    main()
