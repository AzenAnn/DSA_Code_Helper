// @ds-problem: 02_linear_list/P02_merge_sorted_arrays
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 0, m = 0;
    if (scanf("%d", &n) != 1) return 0;
    int* a = n > 0 ? (int*)malloc((size_t)n * sizeof(int)) : NULL;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) break;
    }

    if (scanf("%d", &m) != 1) {
        free(a);
        return 0;
    }
    int* b = m > 0 ? (int*)malloc((size_t)m * sizeof(int)) : NULL;
    for (int j = 0; j < m; j++) {
        if (scanf("%d", &b[j]) != 1) break;
    }

    /* TODO: 使用双指针 O(n + m) 合并 a 和 b；均为空表时输出 EMPTY */

    free(a);
    free(b);
    return 0;
}
