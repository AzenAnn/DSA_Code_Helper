# @ds-problem: 08_sort/P05_sort_by_pass_trace
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    mode = data[0]
    n = int(data[1])
    a = [int(v) for v in data[2 : 2 + n]]

    # TODO: 根据 mode ("INSERT" 或 "SHELL") 按趟执行排序并输出每趟结果
    if mode == "SHELL":
        k = int(data[2 + n])
        gaps = [int(v) for v in data[3 + n : 3 + n + k]]
        _ = (a, gaps)
    else:
        _ = a


if __name__ == "__main__":
    main()
