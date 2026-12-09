# @ds-problem: 01_stl_simulation/P05_simplify_unix_path
import sys


def simplify_path(path: str) -> str:
    # TODO: 按 '/' 切分，用列表模拟栈构造规范路径
    _ = path
    return "/"


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    out = [simplify_path(data[i]) for i in range(1, t + 1)]
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
