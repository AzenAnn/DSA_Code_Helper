#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // Event stack: positive u = enter node u; -1 = output '('; -2 = output ')'
    // -3 = output "()"
    vector<int> st;
    st.reserve(static_cast<size_t>(n) * 4);
    st.push_back(1);

    string out;
    out.reserve(static_cast<size_t>(n) * 8);

    while (!st.empty()) {
        int ev = st.back();
        st.pop_back();
        if (ev == -1) {
            out.push_back('(');
        } else if (ev == -2) {
            out.push_back(')');
        } else if (ev == -3) {
            out += "()";
        } else {
            out += to_string(val[ev]);
            int l = lc[ev];
            int r = rc[ev];
            if (l == 0 && r == 0) {
                continue;
            }
            // Push in reverse order of output
            if (r != 0) {
                st.push_back(-2);
                st.push_back(r);
                st.push_back(-1);
            }
            if (l != 0) {
                st.push_back(-2);
                st.push_back(l);
                st.push_back(-1);
            } else {
                // l == 0 && r != 0
                st.push_back(-3);
            }
        }
    }

    cout << out << "\n";
    return 0;
}
