// @ds-problem: 09_search/P08_luogu_b2093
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
    vector<int> a(n + 1);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    int x = 0;
    cin >> x;

    // TODO: 使用顺序查找（或带监视哨的顺序查找）输出 x 第一次出现的 0-based 下标，不存在输出 -1
    (void)a;
    (void)x;

    return 0;
}
