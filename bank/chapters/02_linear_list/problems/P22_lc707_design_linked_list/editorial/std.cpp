#include <iostream>
#include <string>
using namespace std;

class MyLinkedList {
    struct Node {
        int val;
        Node* prev;
        Node* next;
        Node(int v = 0, Node* p = nullptr, Node* n = nullptr)
            : val(v), prev(p), next(n) {}
    };

    Node* head;
    Node* tail;
    int size;

    Node* getNode(int index) const {
        if (index < size - index) {
            Node* cur = head->next;
            for (int i = 0; i < index; i++) cur = cur->next;
            return cur;
        } else {
            Node* cur = tail->prev;
            for (int i = size - 1; i > index; i--) cur = cur->prev;
            return cur;
        }
    }

public:
    MyLinkedList() : size(0) {
        head = new Node();
        tail = new Node();
        head->next = tail;
        tail->prev = head;
    }

    ~MyLinkedList() {
        Node* cur = head;
        while (cur != nullptr) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
    }

    int get(int index) const {
        if (index < 0 || index >= size) return -1;
        return getNode(index)->val;
    }

    void addAtHead(int val) {
        addAtIndex(0, val);
    }

    void addAtTail(int val) {
        addAtIndex(size, val);
    }

    void addAtIndex(int index, int val) {
        if (index > size) return;
        if (index < 0) index = 0;
        Node* succ = (index == size) ? tail : getNode(index);
        Node* pred = succ->prev;
        Node* node = new Node(val, pred, succ);
        pred->next = node;
        succ->prev = node;
        size++;
    }

    void deleteAtIndex(int index) {
        if (index < 0 || index >= size) return;
        Node* target = getNode(index);
        target->prev->next = target->next;
        target->next->prev = target->prev;
        delete target;
        size--;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    MyLinkedList lst;
    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "get") {
            int idx = 0;
            cin >> idx;
            cout << lst.get(idx) << '\n';
        } else if (op == "addAtHead") {
            int val = 0;
            cin >> val;
            lst.addAtHead(val);
        } else if (op == "addAtTail") {
            int val = 0;
            cin >> val;
            lst.addAtTail(val);
        } else if (op == "addAtIndex") {
            int idx = 0, val = 0;
            cin >> idx >> val;
            lst.addAtIndex(idx, val);
        } else if (op == "deleteAtIndex") {
            int idx = 0;
            cin >> idx;
            lst.deleteAtIndex(idx);
        }
    }
    return 0;
}
