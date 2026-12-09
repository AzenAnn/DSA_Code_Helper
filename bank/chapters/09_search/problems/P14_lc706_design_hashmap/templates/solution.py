# @ds-problem: 09_search/P14_lc706_design_hashmap
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    idx = 1

    # TODO: 手写线性探测或链地址法哈希映射，处理 q 条操作
    for _ in range(q):
        op = data[idx]
        idx += 1
        if op == "put":
            _k = int(data[idx])
            _v = int(data[idx + 1])
            idx += 2
            _ = (_k, _v)
        else:
            _k = int(data[idx])
            idx += 1
            _ = _k


if __name__ == "__main__":
    main()
