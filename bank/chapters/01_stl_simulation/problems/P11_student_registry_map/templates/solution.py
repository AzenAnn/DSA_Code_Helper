# @ds-problem: 01_stl_simulation/P11_student_registry_map
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    registry: dict[str, int] = {}

    # TODO: 解析 n 条操作指令并模拟学籍管理系统的增删改查
    _ = (n, registry)


if __name__ == "__main__":
    main()
