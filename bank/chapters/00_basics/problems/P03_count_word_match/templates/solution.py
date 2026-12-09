# @ds-problem: 00_basics/P03_count_word_match
import sys


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if len(lines) < 2:
        return
    word = lines[0].strip().lower()
    article = lines[1]

    # TODO: 线性扫描 article 中的每个独立单词，记录匹配次数与首次出现下标
    _ = (word, article)
    sys.stdout.write("-1\n")


if __name__ == "__main__":
    main()
