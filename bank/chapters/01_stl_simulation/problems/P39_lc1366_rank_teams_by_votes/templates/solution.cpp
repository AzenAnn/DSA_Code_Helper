// @ds-problem: 01_stl_simulation/P39_lc1366_rank_teams_by_votes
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

    // TODO: 统计各队在每个顺位的得票数，按规则排序后输出最终排名字符串
    return 0;
}
