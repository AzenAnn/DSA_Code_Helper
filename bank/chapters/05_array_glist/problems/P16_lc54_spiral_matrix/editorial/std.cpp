#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) {
        return 0;
    }
    vector<vector<int>> mat(m, vector<int>(n));
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> mat[i][j];
        }
    }

    vector<int> ans;
    ans.reserve(static_cast<size_t>(m) * static_cast<size_t>(n));
    int top = 0, bottom = m - 1, left = 0, right = n - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; ++j) {
            ans.push_back(mat[top][j]);
        }
        ++top;
        for (int i = top; i <= bottom; ++i) {
            ans.push_back(mat[i][right]);
        }
        --right;
        if (top <= bottom) {
            for (int j = right; j >= left; --j) {
                ans.push_back(mat[bottom][j]);
            }
            --bottom;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; --i) {
                ans.push_back(mat[i][left]);
            }
            ++left;
        }
    }

    for (size_t i = 0; i < ans.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
