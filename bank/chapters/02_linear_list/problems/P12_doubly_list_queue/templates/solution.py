# @ds-problem: 02_linear_list/P12_doubly_list_queue
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])

    # TODO: 使用数组双向链表 (L, R) + removed 实现 O(1) 插入与删除，空队列输出 EMPTY
    _ = n


if __name__ == "__main__":
    main()
