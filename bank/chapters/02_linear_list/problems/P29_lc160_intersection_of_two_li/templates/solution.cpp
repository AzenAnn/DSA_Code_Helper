// @ds-problem: 02_linear_list/P29_lc160_intersection_of_two_li
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int id;
    int val;
    ListNode* next;
    ListNode(int i = 0, int v = 0, ListNode* nxt = nullptr)
        : id(i), val(v), next(nxt) {}
};

ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
    // TODO: 返回两个链表的第一个公共结点指针，不相交返回 nullptr
    (void)headA;
    (void)headB;
    return nullptr;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, headA = -1, headB = -1;
    if (!(cin >> n >> headA >> headB)) return 0;

    // TODO: 读入 n 个结点构建链表，调用 getIntersectionNode 并输出结果
    (void)n;
    (void)headA;
    (void)headB;
    return 0;
}
