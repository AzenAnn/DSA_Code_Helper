#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

static int n;
static vector<int> nums;
static vector<int> path;

static void dfs(int start) {
    if (path.empty()) {
        cout << "EMPTY\n";
    } else {
        for (size_t i = 0; i < path.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << path[i];
        }
        cout << '\n';
    }
    for (int i = start; i < n; ++i) {
        path.push_back(nums[i]);
        dfs(i + 1);
        path.pop_back();
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    if (!(cin >> n)) return 0;
    nums.resize(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    sort(nums.begin(), nums.end());
    path.reserve(n);
    dfs(0);
    return 0;
}
