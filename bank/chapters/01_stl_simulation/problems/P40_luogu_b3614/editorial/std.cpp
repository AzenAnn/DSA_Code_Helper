#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        int n = 0;
        cin >> n;
        vector<unsigned long long> st;
        for (int i = 0; i < n; i++) {
            string op;
            cin >> op;
            if (op == "push") {
                unsigned long long x = 0;
                cin >> x;
                st.push_back(x);
            } else if (op == "pop") {
                if (st.empty()) {
                    cout << "Empty\n";
                } else {
                    st.pop_back();
                }
            } else if (op == "query") {
                if (st.empty()) {
                    cout << "Anguei!\n";
                } else {
                    cout << st.back() << '\n';
                }
            } else if (op == "size") {
                cout << st.size() << '\n';
            }
        }
    }
    return 0;
}
