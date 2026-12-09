#include <iostream>
#include <vector>
using namespace std;

static int n, k;
static vector<int> path;

static void dfs(int start) {
    if (static_cast<int>(path.size()) == k) {
        for (int i = 0; i < k; ++i) {
            if (i > 0) cout << ' ';
            cout << path[i];
        }
        cout << '\n';
        return;
    }
    int need = k - static_cast<int>(path.size());
    int limit = n - need + 1;
    for (int i = start; i <= limit; ++i) {
        path.push_back(i);
        dfs(i + 1);
        path.pop_back();
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    if (!(cin >> n >> k)) return 0;
    path.reserve(k);
    dfs(1);
    return 0;
}
