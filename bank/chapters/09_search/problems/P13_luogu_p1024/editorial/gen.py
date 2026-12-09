import os
import sys


def poly_from_roots(a: float, r1: float, r2: float, r3: float) -> tuple[float, float, float, float]:
    # a * (x - r1) * (x - r2) * (x - r3)
    b = -a * (r1 + r2 + r3)
    c = a * (r1 * r2 + r2 * r3 + r3 * r1)
    d = -a * (r1 * r2 * r3)
    return (a, b, c, d)


def fmt(v: float) -> str:
    if abs(v - round(v)) < 1e-12:
        return str(int(round(v)))
    return f"{v:.10g}"


def write_case(out_dir: str, cid: str, coeffs: tuple[float, float, float, float]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(" ".join(fmt(x) for x in coeffs) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    # All constructed roots are well away from .xx5 rounding boundaries
    cases = [
        # 01: official NOIP 2001 sample: roots -2, 2, 5
        (1, -5, -4, 20),
        # 02: negative leading coeff a=-2, non-integer roots -12.34, 0.56, 7.89
        poly_from_roots(-2.0, -12.34, 0.56, 7.89),
        # 03: extreme endpoints -100, 0, 100
        poly_from_roots(1.0, -100.0, 0.0, 100.0),
        # 04: minimal spacing = 1.00 between consecutive roots
        poly_from_roots(1.0, -5.37, -4.37, -3.37),
        # 05: irrational roots: x^3 - 3x = 0 -> -1.73205..., 0, 1.73205...
        (1.0, 0.0, -3.0, 0.0),
        # 06: decimal coefficients, roots -45.62, 1.23, 33.48
        poly_from_roots(0.5, -45.62, 1.23, 33.48),
        # 07: all negative roots
        poly_from_roots(1.0, -98.12, -50.44, -1.78),
        # 08: all positive roots
        poly_from_roots(1.0, 1.11, 27.63, 99.42),
        # 09: symmetric roots -1, 0, 1 with a = -3
        poly_from_roots(-3.0, -1.0, 0.0, 1.0),
        # 10: large steep coefficients near boundary
        poly_from_roots(10.0, -99.82, 12.34, 98.76),
    ]

    for idx, coeffs in enumerate(cases, start=1):
        write_case(out_dir, f"{idx:02d}", coeffs)


if __name__ == "__main__":
    main()
