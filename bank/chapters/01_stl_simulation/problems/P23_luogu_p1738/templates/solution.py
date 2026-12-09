# @ds-problem: 01_stl_simulation/P23_luogu_p1738
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    paths = data[1 : 1 + n]

    # TODO: 维护已创建的目录集合或目录树，每处理一条路径输出当前文件夹总数
    _ = paths


if __name__ == "__main__":
    main()
