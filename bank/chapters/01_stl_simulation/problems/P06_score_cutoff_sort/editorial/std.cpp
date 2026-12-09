// @ds-problem: 01_stl_simulation/P06_score_cutoff_sort
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Candidate {
    int id;
    int score;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<Candidate> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i].id >> a[i].score;
    }

    sort(a.begin(), a.end(), [](const Candidate& x, const Candidate& y) {
        if (x.score != y.score) return x.score > y.score;
        return x.id < y.id;
    });

    int k = m * 3 / 2;
    int cutoff = a[k - 1].score;
    int cnt = 0;
    while (cnt < n && a[cnt].score >= cutoff) {
        ++cnt;
    }

    cout << cutoff << ' ' << cnt << '\n';
    for (int i = 0; i < cnt; ++i) {
        cout << a[i].id << ' ' << a[i].score << '\n';
    }
    return 0;
}
