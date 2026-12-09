# @ds-problem: 03_stack_queue/P08_base_conversion
import sys


def convert_base(a: int, s: str, b: int) -> str:
    # TODO: 先按原进制 a 解析数值，再用栈短除取余转为 b 进制大写字符串
    _ = (a, s, b)
    return ""


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 3:
        return
    a = int(data[0])
    s = data[1]
    b = int(data[2])
    sys.stdout.write(convert_base(a, s, b) + "\n")


if __name__ == "__main__":
    main()
