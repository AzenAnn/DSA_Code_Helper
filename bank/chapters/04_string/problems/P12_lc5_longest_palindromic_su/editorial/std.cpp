#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    int n = static_cast<int>(s.size());
    int bestStart = 0;
    int bestLen = 1;

    auto expand = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) {
            --l;
            ++r;
        }
        int start = l + 1;
        int len = r - l - 1;
        if (len > bestLen || (len == bestLen && start < bestStart)) {
            bestStart = start;
            bestLen = len;
        }
    };

    for (int i = 0; i < n; ++i) {
        expand(i, i);
        expand(i, i + 1);
    }

    cout << s.substr(bestStart, bestLen) << '\n';
    return 0;
}
