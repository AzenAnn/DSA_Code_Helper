# @ds-problem: 01_stl_simulation/P12_group_anagrams
from collections import defaultdict
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    words = data[1 : 1 + n]

    # TODO: 按字母异位词分组，组内字典序升序、组间按每组首词字典序升序输出
    _ = (defaultdict, words)


if __name__ == "__main__":
    main()
