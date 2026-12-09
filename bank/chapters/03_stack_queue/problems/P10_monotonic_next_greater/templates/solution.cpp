// @ds-problem: 03_stack_queue/P10_monotonic_next_greater
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> nextGreaterIndices(const vector<int> &a) {
    // a 为 1-based 数组，有效下标 1..n；返回长度为 n+1 的答案数组（使用 1..n）
    // TODO: 使用单调递减栈 O(n) 求每个位置右侧第一个严格更大元素的 1-based 下标
    int n = static_cast<int>(a.size()) - 1;
    return vector<int>(n + 1, 0);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; ++i) cin >> a[i];

    vector<int> ans = nextGreaterIndices(a);
    for (int i = 1; i <= n; ++i) {
        cout << ans[i] << (i < n ? ' ' : '\n');
    }
    return 0;
}
