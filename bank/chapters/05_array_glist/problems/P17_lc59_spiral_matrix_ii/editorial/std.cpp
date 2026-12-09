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

    vector<vector<int>> mat(n, vector<int>(n, 0));
    int top = 0, bottom = n - 1, left = 0, right = n - 1;
    int cur = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; ++j) {
            mat[top][j] = cur++;
        }
        ++top;
        for (int i = top; i <= bottom; ++i) {
            mat[i][right] = cur++;
        }
        --right;
        if (top <= bottom) {
            for (int j = right; j >= left; --j) {
                mat[bottom][j] = cur++;
            }
            --bottom;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; --i) {
                mat[i][left] = cur++;
            }
            ++left;
        }
    }

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j > 0) {
                cout << ' ';
            }
            cout << mat[i][j];
        }
        cout << '\n';
    }
    return 0;
}
