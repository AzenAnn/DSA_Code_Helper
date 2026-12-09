# @ds-problem: 06_tree_binary_tree/P37_lc113_path_sum_ii
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    # TODO: 找出并输出所有权值和等于 target 的根到叶子路径，无解输出 NONE
    _ = (n, target)


if __name__ == "__main__":
    main()
