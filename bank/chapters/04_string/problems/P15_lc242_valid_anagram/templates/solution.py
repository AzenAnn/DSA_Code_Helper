# @ds-problem: 04_string/P15_lc242_valid_anagram
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    s, t = data[0], data[1]

    # TODO: 判断 t 是否为 s 的字母异位词，输出 true 或 false
    _ = (s, t)
    print("false")


if __name__ == "__main__":
    main()
