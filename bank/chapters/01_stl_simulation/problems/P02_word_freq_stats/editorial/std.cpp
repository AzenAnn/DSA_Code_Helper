// @ds-problem: 01_stl_simulation/P02_word_freq_stats
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0;
    if (!(cin >> k)) return 0;
    string line;
    getline(cin, line);  // 吃掉第一行换行符

    map<string, int> freq;
    string cur;
    while (getline(cin, line)) {
        for (char c : line) {
            unsigned char uc = static_cast<unsigned char>(c);
            if (isalpha(uc)) {
                cur.push_back(static_cast<char>(tolower(uc)));
            } else if (!cur.empty()) {
                freq[cur]++;
                cur.clear();
            }
        }
        if (!cur.empty()) {
            freq[cur]++;
            cur.clear();
        }
    }

    if (freq.empty()) {
        cout << "EMPTY\n";
        return 0;
    }

    using P = pair<string, int>;
    vector<P> items(freq.begin(), freq.end());
    sort(items.begin(), items.end(), [](const P &a, const P &b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });

    int limit = min(k, static_cast<int>(items.size()));
    for (int i = 0; i < limit; i++) {
        cout << items[i].first << ' ' << items[i].second << '\n';
    }
    return 0;
}
