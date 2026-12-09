# @ds-problem: 06_tree_binary_tree/P47_luogu_p2168
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    w = [int(data[i + 2]) for i in range(n)]
    # TODO: 构造 k 叉哈夫曼树，输出最小 WPL 与最小最大编码长度
    _ = (k, w, heapq)


if __name__ == "__main__":
    main()
