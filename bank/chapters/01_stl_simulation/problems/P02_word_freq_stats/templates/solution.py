# @ds-problem: 01_stl_simulation/P02_word_freq_stats
import re
import sys
from collections import Counter


def main() -> None:
    first = sys.stdin.readline()
    if not first:
        return
    k = int(first.strip())
    text = sys.stdin.read()
    # TODO: 提取所有连续英文字母单词并转小写，统计频次后输出 Top k（若无单词输出 EMPTY）
    _ = (k, text, re, Counter)


if __name__ == "__main__":
    main()
