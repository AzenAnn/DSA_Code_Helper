// @ds-problem: 01_stl_simulation/P48_lc23_merge_k_sorted_lists
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0;
    if (!(cin >> k)) return 0;
    vector<vector<int>> lists(k);
    for (int i = 0; i < k; i++) {
        int m = 0;
        cin >> m;
        lists[i].resize(m);
        for (int j = 0; j < m; j++) {
            cin >> lists[i][j];
        }
    }

    // TODO: 合并 k 个升序链表并输出结果（空链表输出 EMPTY）
    return 0;
}
