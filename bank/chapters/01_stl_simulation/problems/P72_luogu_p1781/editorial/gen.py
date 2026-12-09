import os
import random
import sys


def rand_digits(rng: random.Random, length: int) -> str:
    if length == 1:
        return str(rng.randint(0, 9))
    first = str(rng.randint(1, 9))
    rest = "".join(str(rng.randint(0, 9)) for _ in range(length - 1))
    return first + rest


def write_case(out_dir: str, cid: str, votes: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(votes)}\n")
        f.write("\n".join(votes) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260172)

    # 01: 经典样例
    write_case(out_dir, "01", ["98765", "12365", "87954", "1022356", "985678"])

    # 02: 仅 1 名候选人，0 票边界
    write_case(out_dir, "02", ["0"])

    # 03: 字典序陷阱（"9" vs "10"，"999" vs "1000"）
    write_case(out_dir, "03", ["9", "99", "999", "1000", "899", "10"])

    # 04: 超过 long long (19-25 位) 的高精度比较
    write_case(
        out_dir,
        "04",
        [
            "9223372036854775807",
            "9223372036854775808",
            "18446744073709551615",
            "18446744073709551616",
            "9999999999999999999",
        ],
    )

    # 05: 并列最高票取编号最小者
    big = "9" * 60
    write_case(out_dir, "05", ["8" * 60, big, "9" * 59, big, "1" + "0" * 59])

    # 06: 100 位仅末位相差 1
    base = "5" + "4" * 98
    write_case(out_dir, "06", [base + "3", base + "7", base + "9", base + "8", base + "0"])

    # 07: 首尾元素分别是最大值测试（最后一个候选人胜出）
    c07 = [rand_digits(rng, rng.randint(1, 50)) for _ in range(19)]
    c07.append("9" * 51)
    write_case(out_dir, "07", c07)

    # 08: 100 名候选人，位数 1..100 随机混合
    c08 = [rand_digits(rng, rng.randint(1, 100)) for _ in range(100)]
    write_case(out_dir, "08", c08)

    # 09: 500 名候选人，全部 100 位且前 90 位完全相同
    prefix = rand_digits(rng, 90)
    c09 = [prefix + "".join(str(rng.randint(0, 9)) for _ in range(10)) for _ in range(500)]
    write_case(out_dir, "09", c09)

    # 10: 满规模 1000 名候选人，100 位高精度票数 (~101 KB)
    c10 = [rand_digits(rng, rng.randint(95, 100)) for _ in range(1000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
