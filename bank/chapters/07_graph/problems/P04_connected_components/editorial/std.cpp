// @ds-problem: 07_graph/P04_connected_components
#include <iostream>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;

struct DSU {
    vector<int> fa;
    vector<int> sz;
    int components;

    explicit DSU(int n) : fa(n + 1), sz(n + 1, 1), components(n) {
        iota(fa.begin(), fa.end(), 0);
    }

    int find(int x) {
        int root = x;
        while (fa[root] != root) {
            root = fa[root];
        }
        while (fa[x] != root) {
            int nxt = fa[x];
            fa[x] = root;
            x = nxt;
        }
        return root;
    }

    void unite(int x, int y) {
        int rx = find(x);
        int ry = find(y);
        if (rx == ry) {
            return;
        }
        if (sz[rx] < sz[ry]) {
            swap(rx, ry);
        }
        fa[ry] = rx;
        sz[rx] += sz[ry];
        --components;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    DSU dsu(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        dsu.unite(u, v);
    }

    cout << dsu.components << ' ' << (dsu.components - 1) << '\n';
    return 0;
}
