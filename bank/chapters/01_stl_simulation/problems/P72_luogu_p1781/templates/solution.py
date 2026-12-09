# @ds-problem: 01_stl_simulation/P72_luogu_p1781
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    votes = data[1 : 1 + n]

    # TODO: 找出票数最高（并列时编号最小）的候选人并输出其 1-based 编号与票数
    _ = votes


if __name__ == "__main__":
    main()
