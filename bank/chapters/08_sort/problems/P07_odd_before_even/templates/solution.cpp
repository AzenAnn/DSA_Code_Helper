// @ds-problem: 08_sort/P07_odd_before_even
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

    // TODO: 将所有奇数移到偶数前并保持组内相对顺序（注意负数奇数判定 x % 2 != 0），然后输出
    (void)a;
    return 0;
}
