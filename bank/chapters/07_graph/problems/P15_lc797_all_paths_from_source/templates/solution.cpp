// @ds-problem: 07_graph/P15_lc797_all_paths_from_source
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    // TODO: 读入 DAG，DFS 回溯找出所有 0 -> n-1 的路径，按字典序输出总数与各条路径
    return 0;
}
