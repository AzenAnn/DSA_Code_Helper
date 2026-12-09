# @ds-problem: 02_linear_list/P30_lc234_palindrome_linked_list
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    vals = [int(x) for x in data[1:1 + n]]
    # TODO: 判断是否为回文链表，输出 YES 或 NO
    _ = vals


if __name__ == "__main__":
    main()
