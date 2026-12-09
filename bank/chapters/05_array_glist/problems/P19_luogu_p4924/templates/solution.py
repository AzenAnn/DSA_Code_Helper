# @ds-problem: 05_array_glist/P19_luogu_p4924
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n, m = int(data[0]), int(data[1])
    _ = (n, m)
    # TODO: 初始化 n x n 方阵，模拟 m 次子方阵旋转并输出
    pass


if __name__ == "__main__":
    main()
