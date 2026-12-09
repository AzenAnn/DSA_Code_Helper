# @ds-problem: 06_tree_binary_tree/P36_lc112_path_sum
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    # TODO: 判断是否存在权值和等于 target 的根到叶子路径，输出 YES 或 NO
    _ = (n, target)


if __name__ == "__main__":
    main()
