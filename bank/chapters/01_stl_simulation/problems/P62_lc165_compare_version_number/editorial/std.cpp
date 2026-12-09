#include <algorithm>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

static vector<long long> parse_ver(const string& v) {
    vector<long long> res;
    istringstream iss(v);
    string seg;
    while (getline(iss, seg, '.')) {
        res.push_back(stoll(seg));
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string v1, v2;
        cin >> v1 >> v2;
        auto a = parse_ver(v1);
        auto b = parse_ver(v2);
        size_t n = max(a.size(), b.size());
        int ans = 0;
        for (size_t i = 0; i < n; ++i) {
            long long x = i < a.size() ? a[i] : 0;
            long long y = i < b.size() ? b[i] : 0;
            if (x < y) {
                ans = -1;
                break;
            }
            if (x > y) {
                ans = 1;
                break;
            }
        }
        cout << ans << '\n';
    }
    return 0;
}
