// @ds-problem: 01_stl_simulation/P49_lc1834_single_threaded_cpu
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Task {
    long long enqueue;
    long long duration;
    int id;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<Task> tasks(n);
    for (int i = 0; i < n; i++) {
        cin >> tasks[i].enqueue >> tasks[i].duration;
        tasks[i].id = i;
    }

    // TODO: 模拟单线程 CPU 调度并输出任务执行顺序
    return 0;
}
