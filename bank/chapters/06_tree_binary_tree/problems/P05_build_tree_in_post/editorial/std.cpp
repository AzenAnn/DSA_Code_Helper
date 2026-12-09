// @ds-problem: 06_tree_binary_tree/P05_build_tree_in_post
#include <iostream>
#include <stack>
#include <unordered_map>
#include <vector>

using namespace std;

struct Frame {
    int inL;
    int inR;
    int postL;
    int postR;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    if (n == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> inorder(n), postorder(n);
    unordered_map<int, int> pos;
    pos.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        cin >> inorder[i];
        pos[inorder[i]] = i;
    }
    for (int i = 0; i < n; ++i) {
        cin >> postorder[i];
    }

    vector<int> preorder;
    preorder.reserve(n);

    stack<Frame> st;
    st.push({0, n - 1, 0, n - 1});

    while (!st.empty()) {
        Frame cur = st.top();
        st.pop();

        int rootVal = postorder[cur.postR];
        preorder.push_back(rootVal);

        int k = pos[rootVal];
        int leftSize = k - cur.inL;
        int rightSize = cur.inR - k;

        // 栈为后进先出：先压右子树，再压左子树，弹出顺序即为 根->左->右
        if (rightSize > 0) {
            st.push({k + 1, cur.inR, cur.postL + leftSize, cur.postR - 1});
        }
        if (leftSize > 0) {
            st.push({cur.inL, k - 1, cur.postL, cur.postL + leftSize - 1});
        }
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << preorder[i];
    }
    cout << '\n';
    return 0;
}
