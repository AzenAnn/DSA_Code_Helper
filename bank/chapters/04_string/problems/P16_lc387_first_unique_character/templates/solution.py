# @ds-problem: 04_string/P16_lc387_first_unique_character
import sys


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return

    # TODO: 找出第一个唯一字符的 0-based 下标，不存在输出 -1
    print(-1)


if __name__ == "__main__":
    main()
