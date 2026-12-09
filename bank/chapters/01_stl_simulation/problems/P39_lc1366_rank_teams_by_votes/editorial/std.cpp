#include <algorithm>
#include <iostream>
#include <string>
#include <tuple>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> votes(n);
    for (int i = 0; i < n; i++) {
        cin >> votes[i];
    }

    int m = static_cast<int>(votes[0].size());
    vector<vector<int>> cnt(26, vector<int>(m, 0));
    for (const string& v : votes) {
        for (int pos = 0; pos < m; pos++) {
            cnt[v[pos] - 'A'][pos]++;
        }
    }

    string teams = votes[0];
    sort(teams.begin(), teams.end(), [&](char a, char b) {
        const auto& ca = cnt[a - 'A'];
        const auto& cb = cnt[b - 'A'];
        if (ca != cb) return ca > cb;
        return a < b;
    });

    cout << teams << '\n';
    return 0;
}
