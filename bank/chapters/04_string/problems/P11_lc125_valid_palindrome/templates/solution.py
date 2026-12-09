# @ds-problem: 04_string/P11_lc125_valid_palindrome
import sys


def main() -> None:
    line = sys.stdin.readline()
    if not line:
        return
    s = line.rstrip("\r\n")
    # TODO: 忽略大小写与非字母数字字符，判断是否为回文串，输出 true 或 false
    _ = s


if __name__ == "__main__":
    main()
