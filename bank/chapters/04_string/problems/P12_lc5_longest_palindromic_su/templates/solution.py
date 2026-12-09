# @ds-problem: 04_string/P12_lc5_longest_palindromic_su
import sys


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return

    # TODO: 找出 s 中最早出现的最长回文子串并输出
    print(s[0])


if __name__ == "__main__":
    main()
