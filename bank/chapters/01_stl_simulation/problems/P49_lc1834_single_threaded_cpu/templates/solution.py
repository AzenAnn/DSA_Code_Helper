# @ds-problem: 01_stl_simulation/P49_lc1834_single_threaded_cpu
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    tasks = []
    idx = 1
    for i in range(n):
        enq = int(data[idx])
        dur = int(data[idx + 1])
        idx += 2
        tasks.append((enq, dur, i))

    # TODO: 模拟单线程 CPU 调度并输出任务执行顺序
    _ = tasks


if __name__ == "__main__":
    main()
