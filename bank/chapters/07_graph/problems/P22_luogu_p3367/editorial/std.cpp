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
        int r = x;
        while (fa[r] != r) {
            r = fa[r];
        }
        while (fa[x] != r) {
            int nxt = fa[x];
            fa[x] = r;
            x = nxt;
        }
        return r;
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
        int z = 0, x = 0, y = 0;
        cin >> z >> x >> y;
        if (z == 1) {
            dsu.unite(x, y);
        } else {
            cout << (dsu.find(x) == dsu.find(y) ? 'Y' : 'N') << '\n';
        }
    }
    return 0;
}
