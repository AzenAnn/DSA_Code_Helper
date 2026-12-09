import os
import random
import sys


def write_case(out_dir: str, cid: str, nums1: list[int], nums2: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(nums1)} {len(nums2)}\n")
        f.write(" ".join(map(str, nums1)) + "\n")
        f.write(" ".join(map(str, nums2)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260322)

    write_case(out_dir, "01", [4, 1, 2], [1, 3, 4, 2])
    write_case(out_dir, "02", [7], [7])
    write_case(out_dir, "03", [1, 3, 5, 7, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9])
    write_case(out_dir, "04", [9, 6, 3, 1], [9, 8, 7, 6, 5, 4, 3, 2, 1])
    write_case(out_dir, "05", [-10, 0, 5, -3], [-10, -20, -3, 0, -1, 5, -5])

    # Case 06: wavy
    n6 = 50
    nums2_6 = []
    for i in range(n6):
        nums2_6.append(100 + i if i % 2 == 0 else 50 - i)
    nums1_6 = rng.sample(nums2_6, 30)
    write_case(out_dir, "06", nums1_6, nums2_6)

    # Case 07: decreasing then huge peak
    nums2_7 = list(range(200, 0, -1)) + [500] + list(range(400, 300, -1))
    nums1_7 = rng.sample(nums2_7, 100)
    write_case(out_dir, "07", nums1_7, nums2_7)

    # Case 08: medium random
    nums2_8 = rng.sample(range(-50000, 50000), 3000)
    nums1_8 = rng.sample(nums2_8, 1000)
    write_case(out_dir, "08", nums1_8, nums2_8)

    # Case 09: large decreasing + single peak at end (triggers O(n) mass pop)
    nums2_9 = list(range(11999, 0, -1)) + [99999]
    nums1_9 = rng.sample(nums2_9, 8000)
    write_case(out_dir, "09", nums1_9, nums2_9)

    # Case 10: large random (~170 KB)
    nums2_10 = rng.sample(range(-99999, 100000), 15000)
    nums1_10 = rng.sample(nums2_10, 12000)
    write_case(out_dir, "10", nums1_10, nums2_10)


if __name__ == "__main__":
    main()
