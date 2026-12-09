#include <iostream>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;

struct DSU {
    vector<int> fa;
    vector<int> sz;

    explicit DSU(int n) : fa(n), sz(n, 1) {
        iota(fa.begin(), fa.end(), 0);
    }

    int find(int x) {
        while (fa[x] != x) {
            fa[x] = fa[fa[x]];
            x = fa[x];
        }
        return x;
    }

    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) {
            return;
        }
        if (sz[a] < sz[b]) {
            swap(a, b);
        }
        fa[b] = a;
        sz[a] += sz[b];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0, source = 0, destination = 0;
    if (!(cin >> n >> m >> source >> destination)) {
        return 0;
    }

    DSU dsu(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        dsu.unite(u, v);
    }

    cout << (dsu.find(source) == dsu.find(destination) ? "YES\n" : "NO\n");
    return 0;
}
