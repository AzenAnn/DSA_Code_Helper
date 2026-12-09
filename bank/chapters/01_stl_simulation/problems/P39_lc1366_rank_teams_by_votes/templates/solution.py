# @ds-problem: 01_stl_simulation/P39_lc1366_rank_teams_by_votes
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    votes = data[1 : 1 + n]

    # TODO: 统计各队在每个顺位的得票数，按规则排序后输出最终排名字符串
    _ = votes


if __name__ == "__main__":
    main()
