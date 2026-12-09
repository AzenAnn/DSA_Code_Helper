# @ds-problem: 04_string/P13_lc557_reverse_words_in_a_str
import sys


def main() -> None:
    line = sys.stdin.readline().rstrip("\r\n")
    if not line:
        return

    # TODO: 反转每个单词中的字符并输出
    print(line)


if __name__ == "__main__":
    main()
