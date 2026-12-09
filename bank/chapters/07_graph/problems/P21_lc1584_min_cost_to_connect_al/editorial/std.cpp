#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<long long> x(n), y(n);
    for (int i = 0; i < n; ++i) {
        cin >> x[i] >> y[i];
    }

    const long long INF = (1LL << 60);
    vector<long long> minDist(n, INF);
    vector<char> vis(n, 0);
    minDist[0] = 0;

    long long total = 0;
    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i) {
            if (!vis[i] && (u == -1 || minDist[i] < minDist[u])) {
                u = i;
            }
        }
        vis[u] = 1;
        total += minDist[u];
        for (int v = 0; v < n; ++v) {
            if (!vis[v]) {
                long long d = llabs(x[u] - x[v]) + llabs(y[u] - y[v]);
                if (d < minDist[v]) {
                    minDist[v] = d;
                }
            }
        }
    }

    cout << total << '\n';
    return 0;
}
