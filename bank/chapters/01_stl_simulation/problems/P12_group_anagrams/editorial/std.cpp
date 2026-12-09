// @ds-problem: 01_stl_simulation/P12_group_anagrams
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    map<string, vector<string>> mp;
    for (int i = 0; i < n; ++i) {
        string word;
        cin >> word;
        string key = word;
        sort(key.begin(), key.end());
        mp[key].push_back(move(word));
    }

    vector<vector<string>> groups;
    groups.reserve(mp.size());
    for (auto &kv : mp) {
        auto &vec = kv.second;
        sort(vec.begin(), vec.end());
        groups.push_back(move(vec));
    }

    sort(groups.begin(), groups.end(), [](const vector<string> &a, const vector<string> &b) {
        return a[0] < b[0];
    });

    for (const auto &g : groups) {
        for (size_t i = 0; i < g.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << g[i];
        }
        cout << '\n';
    }
    return 0;
}
