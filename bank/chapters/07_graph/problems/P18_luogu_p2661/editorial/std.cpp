#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<int> nxt(n + 1, 0);
    vector<int> indeg(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> nxt[i];
        ++indeg[nxt[i]];
    }

    vector<bool> removed(n + 1, false);
    queue<int> q;
    for (int i = 1; i <= n; ++i) {
        if (indeg[i] == 0) {
            q.push(i);
            removed[i] = true;
        }
    }

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        int v = nxt[u];
        if (--indeg[v] == 0) {
            removed[v] = true;
            q.push(v);
        }
    }

    int ans = n;
    for (int i = 1; i <= n; ++i) {
        if (removed[i]) {
            continue;
        }
        int len = 0;
        int cur = i;
        while (!removed[cur]) {
            removed[cur] = true;
            cur = nxt[cur];
            ++len;
        }
        ans = min(ans, len);
    }

    cout << ans << '\n';
    return 0;
}
