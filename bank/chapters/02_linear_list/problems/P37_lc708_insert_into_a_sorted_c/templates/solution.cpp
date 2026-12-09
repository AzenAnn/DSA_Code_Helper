// @ds-problem: 02_linear_list/P37_lc708_insert_into_a_sorted_c
#include <iostream>
using namespace std;

struct Node {
    int val;
    Node *next;
    explicit Node(int v, Node *nxt = nullptr) : val(v), next(nxt) {}
};

Node *insertCircular(Node *head, int insertVal) {
    // TODO: 将 insertVal 插入循环非降序单链表中，返回入口结点 head
    Node *node = new Node(insertVal);
    if (head == nullptr) {
        node->next = node;
        return node;
    }
    node->next = head->next;
    head->next = node;
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, insertVal;
    if (!(cin >> n >> insertVal)) return 0;

    Node *head = nullptr;
    Node *tail = nullptr;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        Node *node = new Node(x);
        if (head == nullptr) {
            head = tail = node;
        } else {
            tail->next = node;
            tail = node;
        }
    }
    if (tail != nullptr) tail->next = head;

    head = insertCircular(head, insertVal);
    Node *cur = head;
    for (int i = 0; i < n + 1; ++i) {
        if (i > 0) cout << ' ';
        cout << cur->val;
        cur = cur->next;
    }
    cout << '\n';

    cur = head;
    for (int i = 0; i < n + 1; ++i) {
        Node *nxt = cur->next;
        delete cur;
        cur = nxt;
    }
    return 0;
}
