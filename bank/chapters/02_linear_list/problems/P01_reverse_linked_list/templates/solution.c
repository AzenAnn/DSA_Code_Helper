// @ds-problem: 02_linear_list/P01_reverse_linked_list
#include <stddef.h>

#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
typedef struct ListNode {
    int val;
    struct ListNode* next;
} ListNode;
#endif

ListNode* reverseList(ListNode* head) {
    /* TODO: 使用三指针原地反转单链表，返回反转后的新表头 */
    return head;
}
