# @ds-problem: 04_string/P01_kmp_match
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    s, t = data[0], data[1]
    # TODO: 计算 0-based next 数组（next[0] = -1）并输出所有匹配位置（允许重叠）
    _ = (s, t)


if __name__ == "__main__":
    main()
