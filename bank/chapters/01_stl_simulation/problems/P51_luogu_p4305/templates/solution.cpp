// @ds-problem: 01_stl_simulation/P51_luogu_p4305
#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        int n = 0;
        cin >> n;
        vector<int> a(n);
        for (int i = 0; i < n; i++) {
            cin >> a[i];
        }
        // TODO: 保序去重并输出本组结果
    }
    return 0;
}
