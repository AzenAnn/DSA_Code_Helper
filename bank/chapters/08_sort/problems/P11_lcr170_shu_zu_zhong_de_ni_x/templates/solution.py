# @ds-problem: 08_sort/P11_lcr170_shu_zu_zhong_de_ni_x
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    record = [int(v) for v in data[1 : 1 + n]]

    # TODO: 计算交易逆序对总数并输出
    _ = record


if __name__ == "__main__":
    main()
