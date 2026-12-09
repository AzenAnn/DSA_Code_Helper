#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int a = 0, b = 0, c = 0, d = 0;
    if (!(cin >> a >> b >> c >> d)) return 0;

    int diff = (c * 60 + d) - (a * 60 + b);
    cout << (diff / 60) << ' ' << (diff % 60) << '\n';
    return 0;
}
