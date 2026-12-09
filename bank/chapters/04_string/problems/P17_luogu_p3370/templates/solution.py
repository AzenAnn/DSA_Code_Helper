# @ds-problem: 04_string/P17_luogu_p3370
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    strs = data[1 : 1 + n]

    # TODO: 统计不同字符串的个数
    _ = strs
    print(0)


if __name__ == "__main__":
    main()
