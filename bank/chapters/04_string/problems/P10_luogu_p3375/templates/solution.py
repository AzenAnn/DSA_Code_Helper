# @ds-problem: 04_string/P10_luogu_p3375
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    s1, s2 = data[0], data[1]
    # TODO: 用 KMP 算法输出 s2 在 s1 中所有 1-based 出现位置（每行一个），最后一行输出 s2 的前缀函数 pi
    _ = (s1, s2)


if __name__ == "__main__":
    main()
