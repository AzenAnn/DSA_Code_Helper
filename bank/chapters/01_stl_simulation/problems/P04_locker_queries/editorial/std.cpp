// @ds-problem: 01_stl_simulation/P04_locker_queries
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;

    vector<unordered_map<int, int>> lockers(n + 1);
    for (int t = 0; t < q; ++t) {
        int op = 0, i = 0, j = 0;
        cin >> op >> i >> j;
        if (op == 1) {
            int k = 0;
            cin >> k;
            if (k == 0) {
                lockers[i].erase(j);
            } else {
                lockers[i][j] = k;
            }
        } else {
            auto it = lockers[i].find(j);
            cout << (it == lockers[i].end() ? 0 : it->second) << '\n';
        }
    }
    return 0;
}
