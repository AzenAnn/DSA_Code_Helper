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

    // TODO: 按 score 降序、id 升序排序，求第 floor(m * 1.5) 名的分数线并输出所有达线选手
    (void)m;
    (void)a;

    cout << "0 0\n";
    return 0;
}
