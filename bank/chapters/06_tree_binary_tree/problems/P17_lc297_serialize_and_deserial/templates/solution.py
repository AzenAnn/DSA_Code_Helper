# @ds-problem: 06_tree_binary_tree/P17_lc297_serialize_and_deserial
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    tokens = data[1 : 1 + m]
    # TODO: 反序列化建树，输出规范层次序列化、前序遍历和中序遍历
    pass


if __name__ == "__main__":
    main()
