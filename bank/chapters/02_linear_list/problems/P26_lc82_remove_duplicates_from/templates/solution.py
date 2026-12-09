# @ds-problem: 02_linear_list/P26_lc82_remove_duplicates_from
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    vals = [int(x) for x in data[1:1 + n]]
    # TODO: 删除所有有重复值的结点并输出结果（空表输出 EMPTY）
    _ = vals


if __name__ == "__main__":
    main()
