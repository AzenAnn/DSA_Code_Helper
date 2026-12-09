# @ds-problem: 03_stack_queue/P36_luogu_p1605
import sys


def main() -> None:
    data = list(map(int, sys.stdin.read().split()))
    if len(data) < 7:
        return
    n, m, t = data[0], data[1], data[2]
    sx, sy, fx, fy = data[3], data[4], data[5], data[6]
    obstacles = [(data[7 + 2 * i], data[8 + 2 * i]) for i in range(t)]
    # TODO: 使用 DFS 回溯统计从 (sx, sy) 到 (fx, fy) 的简单路径总数
    _ = (n, m, sx, sy, fx, fy, obstacles)


if __name__ == "__main__":
    main()
