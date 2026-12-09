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

struct AVLTree {
    vector<Node> tr;
    int root = 0;

    AVLTree() {
        tr.reserve(20000);
        tr.push_back({0, 0, 0, 0, 0, 0});  // 0 = null sentinel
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

    int eraseNode(int u, int x, bool removeAll) {
        if (u == 0) return 0;
        if (x < tr[u].val) {
            tr[u].l = eraseNode(tr[u].l, x, removeAll);
        } else if (x > tr[u].val) {
            tr[u].r = eraseNode(tr[u].r, x, removeAll);
        } else {
            if (!removeAll && tr[u].cnt > 1) {
                tr[u].cnt--;
                pushUp(u);
                return u;
            }
            if (tr[u].l == 0 || tr[u].r == 0) {
                return tr[u].l != 0 ? tr[u].l : tr[u].r;
            }
            int s = tr[u].r;
            while (tr[s].l != 0) {
                s = tr[s].l;
            }
            tr[u].val = tr[s].val;
            tr[u].cnt = tr[s].cnt;
            tr[u].r = eraseNode(tr[u].r, tr[s].val, true);
        }
        return balance(u);
    }

    void insert(int x) { root = insertNode(root, x); }
    void erase(int x) { root = eraseNode(root, x, false); }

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
        int ans = 0;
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
        int ans = 0;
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

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    AVLTree tree;
    while (n--) {
        int opt = 0;
        int x = 0;
        cin >> opt >> x;
        if (opt == 1) {
            tree.insert(x);
        } else if (opt == 2) {
            tree.erase(x);
        } else if (opt == 3) {
            cout << tree.getRank(x) << "\n";
        } else if (opt == 4) {
            cout << tree.getKth(x) << "\n";
        } else if (opt == 5) {
            cout << tree.getPrev(x) << "\n";
        } else if (opt == 6) {
            cout << tree.getNext(x) << "\n";
        }
    }
    return 0;
}
