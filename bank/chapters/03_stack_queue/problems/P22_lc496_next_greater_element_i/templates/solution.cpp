// @ds-problem: 03_stack_queue/P22_lc496_next_greater_element_i
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> nextGreaterElement(const vector<int> &nums1, const vector<int> &nums2) {
    // TODO: 使用单调栈预处理 nums2 中每个元素的右侧第一个更大元素，并用哈希表回答 nums1 查询
    (void)nums2;
    return vector<int>(nums1.size(), -1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    if (!(cin >> m >> n)) return 0;
    vector<int> nums1(m), nums2(n);
    for (int i = 0; i < m; ++i) cin >> nums1[i];
    for (int i = 0; i < n; ++i) cin >> nums2[i];

    vector<int> ans = nextGreaterElement(nums1, nums2);
    for (int i = 0; i < m; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
