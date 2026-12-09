#include <iostream>
#include <vector>
using namespace std;

static bool check(long long mid, long long L, const vector<long long>& d, int M) {
    int removed = 0;
    long long last = 0;
    for (long long pos : d) {
        if (pos - last < mid) {
            removed++;
        } else {
            last = pos;
        }
    }
    if (L - last < mid) {
        removed++;
    }
    return removed <= M;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long L = 0;
    int N = 0, M = 0;
    if (!(cin >> L >> N >> M)) {
        return 0;
    }
    vector<long long> d(N);
    for (int i = 0; i < N; i++) {
        cin >> d[i];
    }

    long long l = 1, r = L, ans = 1;
    while (l <= r) {
        long long mid = l + (r - l) / 2;
        if (check(mid, L, d, M)) {
            ans = mid;
            l = mid + 1;
        } else {
            r = mid - 1;
        }
    }

    cout << ans << '\n';
    return 0;
}
