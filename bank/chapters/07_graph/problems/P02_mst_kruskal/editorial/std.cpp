// @ds-problem: 07_graph/P02_mst_kruskal
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

using namespace std;

struct Edge {
    int u;
    int v;
    int w;
};

struct DSU {
    vector<int> fa;

    explicit DSU(int n) : fa(n + 1) {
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

    bool unite(int x, int y) {
        int rx = find(x);
        int ry = find(y);
        if (rx == ry) {
            return false;
        }
        fa[rx] = ry;
        return true;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<Edge> edges;
    edges.reserve(m);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        edges.push_back({u, v, w});
    }

    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
        return a.w < b.w;
    });

    DSU dsu(n);
    long long total = 0;
    int cnt = 0;
    for (const auto& e : edges) {
        if (dsu.unite(e.u, e.v)) {
            total += e.w;
            if (++cnt == n - 1) {
                break;
            }
        }
    }

    if (cnt == n - 1) {
        cout << total << '\n';
    } else {
        cout << -1 << '\n';
    }

    return 0;
}
