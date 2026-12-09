# @ds-problem: 01_stl_simulation/P48_lc23_merge_k_sorted_lists
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    idx = 0
    k = int(data[idx])
    idx += 1
    lists = []
    for _ in range(k):
        m = int(data[idx])
        idx += 1
        lists.append([int(x) for x in data[idx : idx + m]])
        idx += m

    # TODO: 合并 k 个升序链表并输出结果（空链表输出 EMPTY）
    _ = lists


if __name__ == "__main__":
    main()
