# @ds-problem: 03_stack_queue/P16_lc504_base_7
import sys


def convert_to_base7(num: int) -> str:
    # TODO: 使用栈实现除 7 取余法，将 num 转为七进制字符串
    return "0"


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    sys.stdout.write(convert_to_base7(int(s)) + "\n")


if __name__ == "__main__":
    main()
