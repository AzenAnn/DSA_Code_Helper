// @ds-problem: 07_graph/P17_lc207_course_schedule
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    // TODO: 读入 m 条先修关系 (a, b) 表示 b -> a，使用拓扑排序判环，输出 YES 或 NO
    return 0;
}
