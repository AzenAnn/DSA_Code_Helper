# @ds-problem: 03_stack_queue/P12_n_queens_backtrack
import sys


def solve_n_queens(n: int) -> tuple[list[list[int]], int]:
    # TODO: 按行回溯搜索，返回 (字典序前 3 个解列表, 总解数)
    _ = n
    return [], 0


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    first_three, total = solve_n_queens(n)
    out = [" ".join(map(str, sol)) for sol in first_three]
    out.append(str(total))
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
