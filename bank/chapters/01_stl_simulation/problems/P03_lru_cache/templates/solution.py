# @ds-problem: 01_stl_simulation/P03_lru_cache
import sys
from collections import OrderedDict


class LRUCache:
    def __init__(self, cap: int) -> None:
        self.cap = cap
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        # TODO: 实现 O(1) GET
        return -1

    def put(self, key: int, value: int) -> None:
        # TODO: 实现 O(1) PUT
        pass


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    cap = int(data[0])
    q = int(data[1])
    lru = LRUCache(cap)
    out = []
    idx = 2
    for _ in range(q):
        op = data[idx]
        if op == "PUT":
            lru.put(int(data[idx + 1]), int(data[idx + 2]))
            idx += 3
        else:
            out.append(str(lru.get(int(data[idx + 1]))))
            idx += 2
    if out:
        sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
