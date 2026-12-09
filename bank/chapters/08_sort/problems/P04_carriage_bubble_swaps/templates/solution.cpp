// @ds-problem: 08_sort/P04_carriage_bubble_swaps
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
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 使用冒泡排序统计将数组排成非递减序列所需的最少相邻交换次数并输出
    long long swaps = 0;
    (void)a;
    cout << swaps << '\n';
    return 0;
}
