// @ds-problem: 08_sort/P03_heap_sort_sift
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> R(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> R[i];
    }

    // TODO:
    // 1. 自底向上从 i = n / 2 到 1 调用 Sift(R, i, n) 建初始大根堆并输出第 1 行
    // 2. 进行 n - 1 趟堆排序（交换 R[1] 与 R[i]，再 Sift(R, 1, i - 1)）并输出第 2 行

    return 0;
}
