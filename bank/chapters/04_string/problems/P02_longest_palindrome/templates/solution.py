# @ds-problem: 04_string/P02_longest_palindrome
import sys


def longest_palindrome(s: str) -> str:
    # TODO: 中心扩展法求最早出现的最长回文子串
    _ = s
    return ""


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    ans = longest_palindrome(data[0])
    print(len(ans))
    print(ans)


if __name__ == "__main__":
    main()
