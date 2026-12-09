#include <algorithm>
#include <array>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    array<int, 128> cnt{};
    for (unsigned char ch : s) {
        cnt[ch]++;
    }

    vector<pair<int, char>> items;
    for (int c = 0; c < 128; ++c) {
        if (cnt[c] > 0) {
            items.emplace_back(cnt[c], static_cast<char>(c));
        }
    }

    sort(items.begin(), items.end(), [](const pair<int, char>& a, const pair<int, char>& b) {
        if (a.first != b.first) return a.first > b.first;
        return a.second < b.second;
    });

    string ans;
    ans.reserve(s.size());
    for (const auto& [freq, ch] : items) {
        ans.append(static_cast<size_t>(freq), ch);
    }
    cout << ans << '\n';
    return 0;
}
