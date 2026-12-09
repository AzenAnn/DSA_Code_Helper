# @ds-problem: 06_tree_binary_tree/P51_lc108_convert_sorted_array_t
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(data[i + 1]) for i in range(n)]
    # TODO: 折半构造平衡 BST 并输出先序遍历与树高
    _ = nums


if __name__ == "__main__":
    main()
