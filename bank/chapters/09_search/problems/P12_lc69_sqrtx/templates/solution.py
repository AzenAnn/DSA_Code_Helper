# @ds-problem: 09_search/P12_lc69_sqrtx
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    xs = [int(v) for v in data[1 : 1 + t]]

    # TODO: 对每个 x 使用二分查找计算 floor(sqrt(x)) 并逐行输出
    _ = xs


if __name__ == "__main__":
    main()
