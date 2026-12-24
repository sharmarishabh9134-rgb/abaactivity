/* Weighted graph route planner. The same C algorithm is used by the CLI and WebAssembly. */
#ifndef WASM
#include <stdio.h>
#endif
#define N 20
#define INF 1000000000
#define MAX_ROUTE (N * (N - 1) + 1)

static int graph[N][N], need[N], route[MAX_ROUTE], route_length, total;
int *graph_ptr(void) { return &graph[0][0]; }
int *need_ptr(void) { return need; }
int *route_ptr(void) { return route; }
int get_route_length(void) { return route_length; }
int get_total(void) { return total; }

/* Returns 0 on success, 1 for invalid input, 2 for an unreachable stop/depot. */
int calculate(int n) {
    int seen[N], dist[N], used[N], prev[N], path[N], cur = 0;
    total = 0;
    route_length = 0;
    if (n < 2 || n > N) return 1;
    for (int i = 0; i < n; i++) {
        seen[i] = 0;
        if (need[i] != 0 && need[i] != 1) return 1;
        for (int j = 0; j < n; j++)
            if (graph[i][j] < 0 || graph[i][j] > 100000) return 1;
    }
    route[route_length++] = 0;
    while (1) {
        int pending = 0;
        for (int i = 1; i < n; i++) if (need[i] && !seen[i]) pending++;
        if (!pending && cur == 0) break;

        /* Dijkstra's shortest paths from the current location. */
        for (int i = 0; i < n; i++) {
            dist[i] = INF; used[i] = 0; prev[i] = -1;
        }
        dist[cur] = 0;
        for (int k = 0; k < n; k++) {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!used[i] && (u < 0 || dist[i] < dist[u])) u = i;
            if (u < 0 || dist[u] == INF) break;
            used[u] = 1;
            for (int v = 0; v < n; v++)
                if (graph[u][v] > 0 && dist[u] + graph[u][v] < dist[v]) {
                    dist[v] = dist[u] + graph[u][v]; prev[v] = u;
                }
        }

        /* Greedy selection: nearest remaining collection point, then depot. */
        int next = pending ? -1 : 0;
        if (pending)
            for (int i = 1; i < n; i++)
                if (need[i] && !seen[i] && (next < 0 || dist[i] < dist[next])) next = i;
        if (next < 0 || dist[next] == INF) return 2;
        int len = 0;
        for (int v = next; v != cur; v = prev[v]) {
            if (v < 0 || len >= N) return 2;
            path[len++] = v;
        }
        while (len) {
            int v = path[--len];
            if (route_length >= MAX_ROUTE) return 1;
            route[route_length++] = v;
            seen[v] = 1;
        }
        total += dist[next];
        cur = next;
    }
    return 0;
}

#ifndef WASM
int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 2 || n > N) return 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (scanf("%d", &graph[i][j]) != 1) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d", &need[i]) != 1) return 1;
    int status = calculate(n);
    if (status == 1) { puts("Error: invalid input"); return 1; }
    if (status == 2) { puts("Error: unreachable location or depot"); return 2; }
    printf("Route: %d", route[0]);
    for (int i = 1; i < route_length; i++) printf(" -> %d", route[i]);
    printf("\nTotal distance: %d km\n", total);
    return 0;
}
#endif
