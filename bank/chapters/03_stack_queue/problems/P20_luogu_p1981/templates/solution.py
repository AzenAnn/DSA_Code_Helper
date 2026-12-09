# @ds-problem: 03_stack_queue/P20_luogu_p1981
import sys


def eval_mod_10000(s: str) -> int:
    # TODO: 计算仅含 + 和 * 的表达式结果对 10000 取模的值
    return 0


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print(eval_mod_10000(s))


if __name__ == "__main__":
    main()
