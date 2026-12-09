# @ds-problem: 04_string/P04_string_compression
import sys


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    # TODO: 对 s 进行游程编码压缩，若压缩串长度严格小于原串则输出压缩串，否则输出原串
    _ = s


if __name__ == "__main__":
    main()
