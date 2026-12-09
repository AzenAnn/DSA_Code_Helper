#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

struct Node {
    int val;
    int cnt;
    int sz;
    int h;
    int l;
    int r;
};

static const int INF_VAL = 2147483647;

struct AVL {
    vector<Node> tr;
    int root = 0;

    AVL() {
        tr.reserve(16000);
        tr.push_back({0, 0, 0, 0, 0, 0});
    }

    void pushUp(int u) {
        tr[u].sz = tr[tr[u].l].sz + tr[tr[u].r].sz + tr[u].cnt;
        tr[u].h = max(tr[tr[u].l].h, tr[tr[u].r].h) + 1;
    }

    int rotRight(int y) {
        int x = tr[y].l;
        tr[y].l = tr[x].r;
        tr[x].r = y;
        pushUp(y);
        pushUp(x);
        return x;
    }

    int rotLeft(int x) {
        int y = tr[x].r;
        tr[x].r = tr[y].l;
        tr[y].l = x;
        pushUp(x);
        pushUp(y);
        return y;
    }

    int balance(int u) {
        pushUp(u);
        int bf = tr[tr[u].l].h - tr[tr[u].r].h;
        if (bf > 1) {
            if (tr[tr[tr[u].l].l].h < tr[tr[tr[u].l].r].h) {
                tr[u].l = rotLeft(tr[u].l);
            }
            return rotRight(u);
        }
        if (bf < -1) {
            if (tr[tr[tr[u].r].r].h < tr[tr[tr[u].r].l].h) {
                tr[u].r = rotRight(tr[u].r);
            }
            return rotLeft(u);
        }
        return u;
    }

    int insertNode(int u, int x) {
        if (u == 0) {
            int id = static_cast<int>(tr.size());
            tr.push_back({x, 1, 1, 1, 0, 0});
            return id;
        }
        if (x == tr[u].val) {
            tr[u].cnt++;
            pushUp(u);
            return u;
        }
        if (x < tr[u].val) {
            tr[u].l = insertNode(tr[u].l, x);
        } else {
            tr[u].r = insertNode(tr[u].r, x);
        }
        return balance(u);
    }

    void insert(int x) {
        root = insertNode(root, x);
    }

    int getRank(int x) const {
        int u = root;
        int lessCnt = 0;
        while (u != 0) {
            if (x <= tr[u].val) {
                u = tr[u].l;
            } else {
                lessCnt += tr[tr[u].l].sz + tr[u].cnt;
                u = tr[u].r;
            }
        }
        return lessCnt + 1;
    }

    int getKth(int k) const {
        int u = root;
        while (u != 0) {
            int lsz = tr[tr[u].l].sz;
            if (k <= lsz) {
                u = tr[u].l;
            } else if (k <= lsz + tr[u].cnt) {
                return tr[u].val;
            } else {
                k -= lsz + tr[u].cnt;
                u = tr[u].r;
            }
        }
        return 0;
    }

    int getPrev(int x) const {
        int u = root;
        int ans = -INF_VAL;
        while (u != 0) {
            if (tr[u].val < x) {
                ans = tr[u].val;
                u = tr[u].r;
            } else {
                u = tr[u].l;
            }
        }
        return ans;
    }

    int getNext(int x) const {
        int u = root;
        int ans = INF_VAL;
        while (u != 0) {
            if (tr[u].val > x) {
                ans = tr[u].val;
                u = tr[u].l;
            } else {
                u = tr[u].r;
            }
        }
        return ans;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) {
        return 0;
    }

    AVL tree;
    while (q--) {
        int op = 0;
        int x = 0;
        cin >> op >> x;
        if (op == 1) {
            cout << tree.getRank(x) << "\n";
        } else if (op == 2) {
            cout << tree.getKth(x) << "\n";
        } else if (op == 3) {
            cout << tree.getPrev(x) << "\n";
        } else if (op == 4) {
            cout << tree.getNext(x) << "\n";
        } else if (op == 5) {
            tree.insert(x);
        }
    }
    return 0;
}
