# @ds-problem: 06_tree_binary_tree/P11_avl_balanced_check
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    if n == 0:
        print("EMPTY")
        print(0)
        return
    nums = [int(x) for x in data[1 : 1 + n]]
    # TODO: 依次将 nums 中的元素插入 AVL 树（实现 LL/RR/LR/RL 旋转），输出先序遍历与树高
    _ = nums


if __name__ == "__main__":
    main()
