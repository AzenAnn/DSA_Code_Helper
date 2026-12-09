# @ds-problem: 01_stl_simulation/P57_lc169_majority_element
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1 : 1 + n]]

    # TODO: 找出出现次数严格大于 n/2 的多数元素并输出
    _ = a


if __name__ == "__main__":
    main()
