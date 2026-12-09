# @ds-problem: 04_string/P14_lc14_longest_common_prefix
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    strs = data[1 : 1 + n]

    # TODO: 求 strs 的最长公共前缀；若为空则输出 -1
    _ = strs
    print("-1")


if __name__ == "__main__":
    main()
