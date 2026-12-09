// @ds-problem: 02_linear_list/P17_lc88_merge_sorted_array
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<int> nums1(m + n, 0);
    for (int i = 0; i < m; ++i) cin >> nums1[i];
    vector<int> nums2(n);
    for (int j = 0; j < n; ++j) cin >> nums2[j];

    // TODO: 使用从后往前的逆向双指针将 nums2 原地合并到 nums1 中并输出
    (void)nums1;
    (void)nums2;
    return 0;
}
