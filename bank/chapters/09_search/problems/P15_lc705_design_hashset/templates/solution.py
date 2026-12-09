# @ds-problem: 09_search/P15_lc705_design_hashset
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])

    # TODO: 手写线性探测或链地址法哈希集合，处理 q 条操作
    for i in range(q):
        _op = data[1 + 2 * i]
        _k = int(data[2 + 2 * i])
        _ = (_op, _k)


if __name__ == "__main__":
    main()
