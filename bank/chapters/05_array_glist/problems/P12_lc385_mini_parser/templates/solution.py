# @ds-problem: 05_array_glist/P12_lc385_mini_parser
import sys


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return

    # TODO: 解析 s 建立嵌套结构，并按要求输出 3 行结果
    print("0 0 0")
    print("EMPTY")
    print(s)


if __name__ == "__main__":
    main()
