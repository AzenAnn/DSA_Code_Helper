// @ds-problem: 01_stl_simulation/P10_wood_warehouse_set
#include <iostream>
#include <iterator>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0;
    if (!(cin >> m)) return 0;

    set<long long> s;
    for (int i = 0; i < m; ++i) {
        int op = 0;
        long long len = 0;
        cin >> op >> len;
        if (op == 1) {
            if (!s.insert(len).second) {
                cout << "Already Exist\n";
            }
        } else {
            if (s.empty()) {
                cout << "Empty\n";
                continue;
            }
            auto it = s.lower_bound(len);
            long long chosen = 0;
            if (it == s.begin()) {
                chosen = *it;
            } else if (it == s.end()) {
                chosen = *prev(it);
            } else {
                long long hi = *it;
                long long lo = *prev(it);
                if (len - lo <= hi - len) {
                    chosen = lo;
                } else {
                    chosen = hi;
                }
            }
            cout << chosen << '\n';
            s.erase(chosen);
        }
    }
    return 0;
}
