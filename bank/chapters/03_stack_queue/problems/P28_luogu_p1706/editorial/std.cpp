#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

static void dfs(int depth, int n, vector<int> &path, vector<bool> &used) {
    if (depth == n) {
        for (int i = 0; i < n; ++i) {
            cout << setw(5) << path[i];
        }
        cout << '\n';
        return;
    }
    for (int i = 1; i <= n; ++i) {
        if (!used[i]) {
            used[i] = true;
            path[depth] = i;
            dfs(depth + 1, n, path, used);
            used[i] = false;
        }
    }
}

void printPermutations(int n) {
    vector<int> path(n);
    vector<bool> used(n + 1, false);
    dfs(0, n, path, used);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    printPermutations(n);
    return 0;
}
