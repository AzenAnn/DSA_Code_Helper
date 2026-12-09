// @ds-problem: 02_linear_list/P39_luogu_p1067
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n + 1);
    for (int i = n; i >= 0; --i) {
        cin >> a[i];
    }

    // TODO: 按格式要求输出多项式
    cout << '\n';
    return 0;
}
