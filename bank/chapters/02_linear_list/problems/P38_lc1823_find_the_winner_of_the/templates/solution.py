# @ds-problem: 02_linear_list/P38_lc1823_find_the_winner_of_the
import sys


def find_the_winner(n: int, k: int) -> int:
    # TODO: 求解约瑟夫环问题，返回 1..n 中的获胜者编号
    return 1


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, k = int(data[0]), int(data[1])
    sys.stdout.write(f"{find_the_winner(n, k)}\n")


if __name__ == "__main__":
    main()
