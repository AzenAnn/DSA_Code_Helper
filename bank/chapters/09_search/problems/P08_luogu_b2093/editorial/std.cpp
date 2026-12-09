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
    vector<int> a(n + 1);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    int x = 0;
    cin >> x;

    // 在末尾设置监视哨，省去循环内越界检查
    a[n] = x;
    int i = 0;
    while (a[i] != x) {
        i++;
    }
    cout << (i == n ? -1 : i) << '\n';
    return 0;
}
