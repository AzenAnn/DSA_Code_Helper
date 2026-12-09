# @ds-problem: 01_stl_simulation/P18_lc1108_defanging_an_ip_addres
import sys


def main() -> None:
    address = sys.stdin.read().strip()
    if not address:
        return
    # TODO: 将 address 中的每个 '.' 替换为 "[.]" 并输出
    _ = address


if __name__ == "__main__":
    main()
