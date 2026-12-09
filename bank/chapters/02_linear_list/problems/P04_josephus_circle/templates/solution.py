# @ds-problem: 02_linear_list/P04_josephus_circle
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, m = int(data[0]), int(data[1])
    # TODO: 模拟约瑟夫环并输出完整出列序列
    _ = (n, m)


if __name__ == "__main__":
    main()
