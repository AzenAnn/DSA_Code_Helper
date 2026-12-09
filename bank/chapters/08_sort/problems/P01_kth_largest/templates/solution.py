# @ds-problem: 08_sort/P01_kth_largest
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 使用快速选择或堆求第 k 大元素并输出
    _ = (k, a)


if __name__ == "__main__":
    main()
