#include <stdio.h>
#include <limits.h>
#define N 20
#define INF 1000000000
int main(void){int n,g[N][N],need[N],seen[N]={0},dist[N],used[N],prev[N],path[N],cur=0,total=0;
if(scanf("%d",&n)!=1||n<2||n>N)return 1;
for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(scanf("%d",&g[i][j])!=1||g[i][j]<0||g[i][j]>100000)return 1;
for(int i=0;i<n;i++)if(scanf("%d",&need[i])!=1)return 1;
need[0]=0; printf("Route: 0");
while(1){int pending=0;for(int i=1;i<n;i++)if(need[i]&&!seen[i])pending++;
if(!pending&&cur==0)break;
for(int i=0;i<n;i++){dist[i]=INF;used[i]=0;prev[i]=-1;}dist[cur]=0;
for(int k=0;k<n;k++){int u=-1;for(int i=0;i<n;i++)if(!used[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]==INF)break;used[u]=1;for(int v=0;v<n;v++)if(g[u][v]>0&&dist[u]+g[u][v]<dist[v]){dist[v]=dist[u]+g[u][v];prev[v]=u;}}
int next=pending?-1:0;if(pending)for(int i=1;i<n;i++)if(need[i]&&!seen[i]&&(next<0||dist[i]<dist[next]))next=i;
if(next<0||dist[next]==INF){printf("\nError: unreachable location or depot\n");return 2;}
int len=0;for(int v=next;v!=cur;v=prev[v])path[len++]=v;while(len){int v=path[--len];printf(" -> %d",v);seen[v]=1;}total+=dist[next];cur=next;
}printf("\nTotal distance: %d km\n",total);return 0;}
