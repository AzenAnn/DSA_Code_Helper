# @ds-problem: 01_stl_simulation/P59_lc290_word_pattern
import sys


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if len(lines) < 2:
        return
    pattern = lines[0].strip()
    words = lines[1].split()

    # TODO: 判断 pattern 与 words 是否构成双射，输出 true 或 false
    _ = (pattern, words)


if __name__ == "__main__":
    main()
