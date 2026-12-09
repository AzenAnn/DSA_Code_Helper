# @ds-problem: 04_string/P07_luogu_p5734
import sys


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if len(lines) < 2:
        return
    q = int(lines[0].strip())
    s = lines[1].strip()
    # TODO: 依次处理 4 类字符串操作并输出结果
    _ = (q, s)


if __name__ == "__main__":
    main()
