# @ds-problem: 03_stack_queue/P23_lc739_daily_temperatures
import sys
from typing import List


def daily_temperatures(temperatures: List[int]) -> List[int]:
    # TODO: 使用单调栈计算每天需要等待的天数
    return [0] * len(temperatures)


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    temps = list(map(int, data[1 : 1 + n]))
    ans = daily_temperatures(temps)
    print(" ".join(map(str, ans)))


if __name__ == "__main__":
    main()
