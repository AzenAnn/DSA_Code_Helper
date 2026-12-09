# @ds-problem: 02_linear_list/P07_rotate_array
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    p = int(data[1])
    a = [int(x) for x in data[2:2 + n]]

    # TODO: 先对 p 取模，再实现循环左移 p 位并输出
    _ = (p, a)


if __name__ == "__main__":
    main()
