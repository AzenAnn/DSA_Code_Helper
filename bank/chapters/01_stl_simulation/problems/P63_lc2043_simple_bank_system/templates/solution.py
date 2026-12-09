# @ds-problem: 01_stl_simulation/P63_lc2043_simple_bank_system
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])
    bal = [0] + [int(x) for x in data[2 : 2 + n]]
    idx = 2 + n

    # TODO: 逐条执行 TRANSFER / DEPOSIT / WITHDRAW 并输出 true 或 false
    _ = (q, bal, idx)


if __name__ == "__main__":
    main()
