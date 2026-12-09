# @ds-problem: 01_stl_simulation/P58_lc692_top_k_frequent_words
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    words = data[2 : 2 + n]

    # TODO: 统计词频并输出前 k 个高频单词（频次降序，字典序升序）
    _ = (k, words)


if __name__ == "__main__":
    main()
