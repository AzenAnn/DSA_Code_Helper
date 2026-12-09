#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

static void dfs(int start, int depth, int n, int r, vector<int> &path) {
    if (depth == r) {
        for (int i = 0; i < r; ++i) {
            cout << setw(3) << path[i];
        }
        cout << '\n';
        return;
    }
    const int limit = n - (r - depth) + 1;
    for (int i = start; i <= limit; ++i) {
        path[depth] = i;
        dfs(i + 1, depth + 1, n, r, path);
    }
}

void printCombinations(int n, int r) {
    vector<int> path(r);
    dfs(1, 0, n, r, path);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, r;
    if (!(cin >> n >> r)) return 0;
    printCombinations(n, r);
    return 0;
}
