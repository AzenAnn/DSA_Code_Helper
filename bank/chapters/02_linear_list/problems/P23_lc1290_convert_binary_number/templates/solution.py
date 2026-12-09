# @ds-problem: 02_linear_list/P23_lc1290_convert_binary_number
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    bits = [int(x) for x in data[1:1 + n]]
    # TODO: 遍历链表/位序列计算十进制值并输出
    _ = bits


if __name__ == "__main__":
    main()
