#include <iostream>
#include <string>
using namespace std;

static bool isGreater(const string& a, const string& b) {
    if (a.size() != b.size()) return a.size() > b.size();
    return a > b;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    int bestId = 1;
    string bestVote;
    for (int i = 1; i <= n; ++i) {
        string v;
        cin >> v;
        if (i == 1 || isGreater(v, bestVote)) {
            bestVote = v;
            bestId = i;
        }
    }

    cout << bestId << '\n' << bestVote << '\n';
    return 0;
}
