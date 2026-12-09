import os
import sys


def write_case(out_dir: str, cid: str, ip: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(ip + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)

    ips = [
        ("01", "1.1.1.1"),
        ("02", "255.100.50.0"),
        ("03", "0.0.0.0"),
        ("04", "255.255.255.255"),
        ("05", "127.0.0.1"),
        ("06", "192.168.1.1"),
        ("07", "10.0.0.254"),
        ("08", "172.16.254.1"),
        ("09", "8.8.4.4"),
        ("10", "203.0.113.195"),
    ]
    for cid, ip in ips:
        write_case(out_dir, cid, ip)


if __name__ == "__main__":
    main()
