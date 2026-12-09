// @ds-problem: 08_sort/P02_merge_inversions
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 实现二路归并排序并统计逆序对总数（使用 long long）
    // 第 1 行输出逆序对总数，第 2 行输出升序序列

    return 0;
}
