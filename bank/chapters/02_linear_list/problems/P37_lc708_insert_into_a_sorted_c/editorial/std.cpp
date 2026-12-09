#include <iostream>
using namespace std;

struct Node {
    int val;
    Node *next;
    explicit Node(int v, Node *nxt = nullptr) : val(v), next(nxt) {}
};

Node *insertCircular(Node *head, int insertVal) {
    Node *node = new Node(insertVal);
    if (head == nullptr) {
        node->next = node;
        return node;
    }
    if (head->next == head) {
        head->next = node;
        node->next = head;
        return head;
    }
    Node *curr = head;
    Node *next = head->next;
    while (next != head) {
        if (curr->val <= insertVal && insertVal <= next->val) {
            break;
        }
        if (curr->val > next->val) {
            if (insertVal >= curr->val || insertVal <= next->val) {
                break;
            }
        }
        curr = curr->next;
        next = next->next;
    }
    curr->next = node;
    node->next = next;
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
