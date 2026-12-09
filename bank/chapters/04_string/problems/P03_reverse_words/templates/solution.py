# @ds-problem: 04_string/P03_reverse_words
import sys


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    t = int(lines[0].strip())
    for i in range(1, t + 1):
        line = lines[i] if i < len(lines) else ""
        # TODO: 提取单词并逆序以单个空格连接输出；若无单词则输出 EMPTY
        _ = line


if __name__ == "__main__":
    main()
