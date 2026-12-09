# @ds-problem: 04_string/P09_lc28_find_the_index_of_the
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    haystack, needle = data[0], data[1]
    # TODO: 找出 needle 在 haystack 中首次出现的 0-based 下标，不存在输出 -1
    _ = (haystack, needle)


if __name__ == "__main__":
    main()
