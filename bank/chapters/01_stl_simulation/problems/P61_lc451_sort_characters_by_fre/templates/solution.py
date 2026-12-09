# @ds-problem: 01_stl_simulation/P61_lc451_sort_characters_by_fre
import sys
from collections import Counter


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    # TODO: 统计字符频次，按频次降序、ASCII 升序输出重排字符串
    _ = (Counter, s)


if __name__ == "__main__":
    main()
