#include <iostream>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;

struct DSU {
    vector<int> fa;
    vector<int> sz;

    explicit DSU(int n) : fa(n + 1), sz(n + 1, 1) {
        iota(fa.begin(), fa.end(), 0);
    }

    int find(int x) {
        while (fa[x] != x) {
            fa[x] = fa[fa[x]];
            x = fa[x];
        }
        return x;
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) {
            return false;
        }
        if (sz[a] < sz[b]) {
            swap(a, b);
        }
        fa[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    DSU dsu(n);
    int ans_u = 0, ans_v = 0;
    for (int i = 0; i < n; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        if (!dsu.unite(u, v)) {
            ans_u = u;
            ans_v = v;
        }
    }

    cout << ans_u << ' ' << ans_v << '\n';
    return 0;
}
