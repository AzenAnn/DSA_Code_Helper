// @ds-problem: 01_stl_simulation/P14_machine_translation
#include <iostream>
#include <queue>
#include <unordered_set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;

    queue<int> q;
    unordered_set<int> in_mem;
    in_mem.reserve(static_cast<size_t>(m) * 2 + 16);

    int lookups = 0;
    for (int i = 0; i < n; ++i) {
        int w = 0;
        cin >> w;
        if (in_mem.count(w)) {
            continue;
        }
        ++lookups;
        if (static_cast<int>(q.size()) == m) {
            in_mem.erase(q.front());
            q.pop();
        }
        q.push(w);
        in_mem.insert(w);
    }

    cout << lookups << '\n';
    return 0;
}
