#include <iostream>
#include <set>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    unordered_map<int, int> idx2num;
    unordered_map<int, set<int>> num2idxs;
    idx2num.reserve(16384);
    num2idxs.reserve(16384);

    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "CHANGE") {
            int idx = 0, num = 0;
            cin >> idx >> num;
            auto it = idx2num.find(idx);
            if (it != idx2num.end()) {
                if (it->second == num) continue;
                int old_num = it->second;
                auto sit = num2idxs.find(old_num);
                if (sit != num2idxs.end()) {
                    sit->second.erase(idx);
                    if (sit->second.empty()) {
                        num2idxs.erase(sit);
                    }
                }
            }
            idx2num[idx] = num;
            num2idxs[num].insert(idx);
        } else {
            int num = 0;
            cin >> num;
            auto sit = num2idxs.find(num);
            if (sit == num2idxs.end() || sit->second.empty()) {
                cout << -1 << '\n';
            } else {
                cout << *sit->second.begin() << '\n';
            }
        }
    }
    return 0;
}
