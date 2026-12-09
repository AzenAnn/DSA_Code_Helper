# @ds-problem: 01_stl_simulation/P69_lc1606_find_servers_that_hand
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    k = int(data[0])
    n = int(data[1])
    arrival = [int(x) for x in data[2 : 2 + n]]
    load = [int(x) for x in data[2 + n : 2 + 2 * n]]

    # TODO: 模拟服务器调度，升序输出处理请求最多的服务器编号
    _ = (heapq, k, arrival, load)


if __name__ == "__main__":
    main()
