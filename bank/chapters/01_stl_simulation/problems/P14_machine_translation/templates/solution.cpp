// @ds-problem: 01_stl_simulation/P14_machine_translation
#include <iostream>
#include <queue>
#include <unordered_set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<int> words(n);
    for (int i = 0; i < n; ++i) {
        cin >> words[i];
    }

    // TODO: 使用 queue + unordered_set 模拟容量为 m 的 FIFO 缓存并输出查词典总次数
    (void)m;
    return 0;
}
