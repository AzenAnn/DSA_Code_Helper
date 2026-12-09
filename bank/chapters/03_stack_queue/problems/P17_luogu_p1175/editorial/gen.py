#!/usr/bin/env python3
import os

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def main() -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    exprs = [
        "8-(3+2*6)/5+4",
        "2^2^3",
        "(2^2)^3",
        "((7))",
        "3-9+5^0*4-2^3",
        "(1-8)/2+(0-9)/4",
        "9-3-2+8/2/2*3-1+6/3*2",
        "((2+3)*(4-1))^2/(5+(2*3-1))-7",
        "2^3^2-(9-4)*3^2+(8+4)/3*5",
        "(1+2)*(3+4)-(5-6)*(7-8)+2^3*4-(9/3+2^2)*(6-1)+(8-3)*(4+2)-5^2+9/2*3-(7-2^2)*(3+1)",
    ]
    for i, e in enumerate(exprs, 1):
        with open(os.path.join(CASES_DIR, f"{i:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(e + "\n")


if __name__ == "__main__":
    main()
