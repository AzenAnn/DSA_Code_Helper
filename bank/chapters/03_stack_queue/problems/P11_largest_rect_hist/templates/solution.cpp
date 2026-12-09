// @ds-problem: 03_stack_queue/P11_largest_rect_hist
#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

long long largestRectangleArea(const vector<long long> &h) {
    // TODO: 使用单调递增栈 O(n) 求柱状图中最大矩形面积
    (void)h;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> h(n);
    for (int i = 0; i < n; ++i) cin >> h[i];
    cout << largestRectangleArea(h) << '\n';
    return 0;
}
