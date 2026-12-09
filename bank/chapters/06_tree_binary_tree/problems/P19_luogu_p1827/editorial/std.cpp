#include <array>
#include <iostream>
#include <string>

using namespace std;

static string ino, pre, post;
static array<int, 256> in_pos;

static void solve(int preL, int preR, int inL, int inR) {
    if (preL > preR) {
        return;
    }
    char root = pre[preL];
    int pos = in_pos[static_cast<unsigned char>(root)];
    int leftSize = pos - inL;
    solve(preL + 1, preL + leftSize, inL, pos - 1);
    solve(preL + leftSize + 1, preR, pos + 1, inR);
    post.push_back(root);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    if (!(cin >> ino >> pre)) {
        return 0;
    }
    in_pos.fill(-1);
    int n = static_cast<int>(ino.size());
    for (int i = 0; i < n; ++i) {
        in_pos[static_cast<unsigned char>(ino[i])] = i;
    }
    post.clear();
    post.reserve(n);
    solve(0, n - 1, 0, n - 1);
    cout << post << '\n';
    return 0;
}
