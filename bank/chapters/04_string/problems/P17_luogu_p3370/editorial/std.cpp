#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    constexpr long long B1 = 131;
    constexpr long long M1 = 1000000007LL;
    constexpr long long B2 = 13331;
    constexpr long long M2 = 1000000009LL;

    vector<pair<long long, long long>> hashes;
    hashes.reserve(n);

    string s;
    for (int i = 0; i < n; ++i) {
        cin >> s;
        long long h1 = 0, h2 = 0;
        for (char ch : s) {
            long long v = static_cast<unsigned char>(ch);
            h1 = (h1 * B1 + v) % M1;
            h2 = (h2 * B2 + v) % M2;
        }
        hashes.emplace_back(h1, h2);
    }

    sort(hashes.begin(), hashes.end());
    hashes.erase(unique(hashes.begin(), hashes.end()), hashes.end());
    cout << hashes.size() << '\n';
    return 0;
}
