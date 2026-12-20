import { dsaProblems } from '@/content/dsa'
import type { DsaProblem } from '@/lib/content/schema'

export const MORNING_HABIT_IDS = {
  aiNews: 'habit-ai-news',
  potd: 'habit-potd',
  dsaAlgo: 'habit-dsa-algo',
} as const

export interface MorningHabitSeed {
  id: string
  title: string
  category: string
}

export const MORNING_HABITS: readonly MorningHabitSeed[] = [
  { id: MORNING_HABIT_IDS.aiNews, title: 'Read AI News', category: 'Morning' },
  { id: MORNING_HABIT_IDS.potd, title: 'Daily POTD', category: 'Morning' },
  { id: MORNING_HABIT_IDS.dsaAlgo, title: 'Famous DSA Algorithm', category: 'Morning' },
]

export interface FamousDsaAlgo {
  id: string
  name: string
  category: string
  intuition: string
  whenToUse: string[]
  steps: string[]
  time: string
  space: string
  code: string
}

export const FAMOUS_DSA_ALGOS: readonly FamousDsaAlgo[] = [
  {
    id: 'kadane',
    name: "Kadane's Algorithm",
    category: 'Arrays / DP',
    intuition:
      'At each element, either extend the best subarray ending at the previous index or start fresh here. A negative running sum can only hurt any future subarray, so dropping it is always optimal.',
    whenToUse: [
      'Maximum sum contiguous subarray (with possible negative numbers).',
      'Best single-interval gain after transforming differences (e.g. stock profit).',
    ],
    steps: [
      'Initialise current sum and best sum to the first element.',
      'For each next value x: current = max(x, current + x).',
      'Update best = max(best, current) and return best.',
    ],
    time: 'O(n) — one linear pass over the array.',
    space: 'O(1) — only two scalar variables.',
    code: `def max_subarray(nums: list[int]) -> int:
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
  },
  {
    id: 'sliding-window',
    name: 'Variable Sliding Window',
    category: 'Arrays / Strings',
    intuition:
      'Instead of recomputing a subarray from scratch at every start index, expand the right boundary to gather state and shrink the left boundary only until the constraint holds again.',
    whenToUse: [
      'Longest or shortest contiguous subarray/substring matching a condition.',
      'Growing the window monotonically moves toward breaking or satisfying the rule.',
    ],
    steps: [
      'Start left = 0 and expand right from 0 to n - 1, adding s[right] to window state.',
      'While the window violates the constraint, remove s[left] and increment left.',
      'Update the best window length after the invariant is restored.',
    ],
    time: 'O(n) — both left and right advance at most n times.',
    space: 'O(k) — frequency map for at most k distinct symbols.',
    code: `def longest_unique_substring(s: str) -> int:
    left = best = 0
    seen: dict[str, int] = {}
    for right, ch in enumerate(s):
        seen[ch] = seen.get(ch, 0) + 1
        while seen[ch] > 1:
            seen[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
  },
  {
    id: 'two-pointers',
    name: 'Converging Two Pointers',
    category: 'Arrays',
    intuition:
      'On sorted data, moving the left pointer increases the sum and moving the right pointer decreases it. Every comparison eliminates an entire row or column of pairs in O(1).',
    whenToUse: [
      'Finding a pair/triple matching a target sum in a sorted array.',
      'Comparing symmetric positions (palindromes, container area).',
    ],
    steps: [
      'Place lo at 0 and hi at n - 1.',
      'Compute total = nums[lo] + nums[hi].',
      'If total == target return [lo, hi]; if smaller, lo += 1; else hi -= 1.',
    ],
    time: 'O(n) — pointers cross once without backtracking.',
    space: 'O(1) — constant pointer state.',
    code: `def two_sum_sorted(nums: list[int], target: int) -> list[int]:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        total = nums[lo] + nums[hi]
        if total == target:
            return [lo, hi]
        if total < target:
            lo += 1
        else:
            hi -= 1
    return []`,
  },
  {
    id: 'binary-search-answer',
    name: 'Binary Search on Answer',
    category: 'Binary Search',
    intuition:
      'When feasible(x) flips cleanly from false to true (or true to false), binary search finds the exact minimum valid answer even if the input array itself is unsorted.',
    whenToUse: [
      'Minimise the maximum load / speed / capacity / days required.',
      'Predicate is monotonic: if speed k works, k + 1 also works.',
    ],
    steps: [
      'Set lo, hi to the tightest valid answer bounds.',
      'Test mid = (lo + hi) // 2 using a greedy O(n) feasible(mid) helper.',
      'If feasible(mid), keep searching left (hi = mid); else search right (lo = mid + 1).',
    ],
    time: 'O(n log M) — log M feasibility checks, each O(n).',
    space: 'O(1) — scalar bounds only.',
    code: `def min_eating_speed(piles: list[int], h: int) -> int:
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  },
  {
    id: 'monotonic-stack',
    name: 'Monotonic Decreasing Stack',
    category: 'Stack',
    intuition:
      'Keep unresolved indices whose values decrease from bottom to top. The moment a larger element arrives, it is the first next-greater answer for every smaller item waiting on top.',
    whenToUse: [
      'Next greater/smaller element or distance to warmer day.',
      'Largest rectangle in histogram / trapping rainwater.',
    ],
    steps: [
      'Maintain a stack of indices with decreasing values.',
      'For each i, x: while stack is non-empty and nums[stack[-1]] < x, pop j and record answer for j.',
      'Push i onto the stack.',
    ],
    time: 'O(n) — each index is pushed once and popped at most once.',
    space: 'O(n) — stack holds up to n indices in the worst case.',
    code: `def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans`,
  },
  {
    id: 'floyd-cycle',
    name: "Floyd's Cycle Detection",
    category: 'Linked List',
    intuition:
      'A fast runner (2 steps) closes the gap to a slow runner (1 step) by 1 node per turn inside a loop, guaranteeing they collide without using a hash set.',
    whenToUse: [
      'Detecting a cycle or finding where a cycle begins in O(1) space.',
      'Finding a duplicate number treated as a functional graph.',
    ],
    steps: [
      'Advance slow by 1 step and fast by 2 steps until they meet or fast hits None.',
      'If no collision, there is no cycle.',
      'To find the entry node: reset slow to head and step both by 1 until they meet.',
    ],
    time: 'O(n) — at most two passes through the list.',
    space: 'O(1) — two pointers only.',
    code: `def has_cycle(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path",
    category: 'Graphs',
    intuition:
      'With non-negative edge weights, the closest unsettled vertex popped from a min-heap already has its final shortest distance — no detour through a farther node can be shorter.',
    whenToUse: [
      'Single-source shortest path with non-negative edge weights.',
      'Network delay time, cheapest travel cost without negative edges.',
    ],
    steps: [
      'Push (0, src) into a min-heap and initialise dist[src] = 0.',
      'Pop the smallest (d, u); skip if d > dist[u] (stale heap entry).',
      'Relax every outgoing edge (u -> v, w): if d + w < dist[v], update and push.',
    ],
    time: 'O((V + E) log V) — each edge may push one entry into the binary heap.',
    space: 'O(V + E) — adjacency list plus distance map and heap.',
    code: `import heapq

def dijkstra(n: int, edges: list[tuple[int, int, int]], src: int) -> list[int]:
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = [float('inf')] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist`,
  },
  {
    id: 'bfs-shortest',
    name: 'BFS Shortest Path (Unweighted)',
    category: 'Graphs / Grid',
    intuition:
      'Exploring layer by layer guarantees the first time you reach any node is along the fewest possible edges, because every step increases distance by exactly 1.',
    whenToUse: [
      'Minimum steps/hops in an unweighted graph, maze, or grid.',
      'Multi-source spread (rotting oranges, distance to nearest zero).',
    ],
    steps: [
      'Enqueue all starting nodes with distance 0 and mark them visited immediately.',
      'Pop from the left of the deque; push unvisited neighbours with distance + 1.',
      'Return distance as soon as the target is dequeued.',
    ],
    time: 'O(V + E) — every node and edge is visited at most once.',
    space: 'O(V) — queue and visited set.',
    code: `from collections import deque

def shortest_grid_path(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    q = deque([(0, 0, 0)])
    seen = {(0, 0)}
    while q:
        r, c, d = q.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))
    return -1`,
  },
  {
    id: 'topological-sort',
    name: "Topological Sort (Kahn's BFS)",
    category: 'Graphs',
    intuition:
      'A node is safe to run once all its prerequisites have finished (indegree hits 0). Repeatedly peeling off zero-indegree nodes orders any DAG and detects cycles when leftovers remain.',
    whenToUse: [
      'Course schedule, build ordering, task dependencies.',
      'Cycle detection in a directed graph.',
    ],
    steps: [
      'Build adjacency list and compute indegree for every vertex.',
      'Enqueue all vertices with indegree == 0.',
      'Pop u, append to order, decrement neighbour indegrees, enqueue newly-zero neighbours.',
    ],
    time: 'O(V + E) — each node and edge processed once.',
    space: 'O(V + E) — graph, indegree array, and queue.',
    code: `from collections import deque

def topo_order(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order: list[int] = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []`,
  },
  {
    id: 'union-find',
    name: 'Union-Find (Disjoint Set Union)',
    category: 'Graphs / DS',
    intuition:
      'Track connected components as rooted trees. Path compression flattens trees on lookup and union-by-rank keeps them shallow, making merges and connectivity queries almost O(1).',
    whenToUse: [
      'Dynamic connectivity, counting components, cycle detection in undirected graphs.',
      "Kruskal's minimum spanning tree, merging accounts/emails.",
    ],
    steps: [
      'Initialise parent[i] = i and rank[i] = 0.',
      'find(x) recursively points parent[x] directly to the root.',
      'union(a, b) attaches the shorter root under the taller root.',
    ],
    time: 'O(α(n)) amortised per operation (effectively constant).',
    space: 'O(n) — parent and rank arrays.',
    code: `class UnionFind:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True`,
  },
  {
    id: 'lru-cache',
    name: 'LRU Cache (OrderedDict / DLL)',
    category: 'Data Structures',
    intuition:
      'A hash map gives O(1) lookup by key; a doubly linked list gives O(1) move-to-most-recent and O(1) eviction from the least-recent end. Combining them nails both requirements.',
    whenToUse: [
      'Bounded cache evicting least-recently-used entries in O(1).',
      'Classic LLD / coding hybrid interview question.',
    ],
    steps: [
      'Store key -> value in OrderedDict (or hash map + doubly linked list).',
      'On get(k): move k to the end (most recent) and return its value.',
      'On put(k, v): update/insert at the end; if over capacity, pop the first (oldest) key.',
    ],
    time: 'O(1) average for both get and put.',
    space: 'O(capacity) — stores at most capacity keys.',
    code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
  },
  {
    id: 'trie',
    name: 'Trie (Prefix Tree)',
    category: 'Strings / Trees',
    intuition:
      'Share common string prefixes along paths from a root node so insert, exact search, and prefix lookup all take time proportional to word length instead of dictionary size.',
    whenToUse: [
      'Autocomplete, prefix matching, spell checking.',
      'Word Search II (pruning board DFS early when prefix does not exist).',
    ],
    steps: [
      'Each node holds a children dict and an is_word boolean.',
      'Insert/walk character by character, creating missing child nodes on insert.',
      'Exact search checks is_word at the end; starts_with only needs the path to exist.',
    ],
    time: 'O(L) per insert/search/prefix where L is the word length.',
    space: 'O(total characters stored across unique prefixes).',
    code: `class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_word = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.is_word = True

    def starts_with(self, prefix: str) -> bool:
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True`,
  },
  {
    id: 'knapsack-dp',
    name: '0/1 Knapsack (1D DP)',
    category: 'Dynamic Programming',
    intuition:
      'Iterating capacity backwards lets a single 1D array represent the previous item row cleanly: each item is considered at most once without overwriting smaller capacities you still need.',
    whenToUse: [
      'Subset sum, partition equal subset sum, choose/skip within a budget.',
      'Optimising value with a single weight/cost constraint.',
    ],
    steps: [
      'Create dp of size capacity + 1 initialised to 0.',
      'For each item (w, v), loop c from capacity down to w.',
      'Transition: dp[c] = max(dp[c], dp[c - w] + v).',
    ],
    time: 'O(n * W) — n items across W capacities.',
    space: 'O(W) — compressed from 2D to 1D.',
    code: `def knapsack(weights: list[int], values: list[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]`,
  },
  {
    id: 'quickselect',
    name: 'Quickselect (K-th Largest)',
    category: 'Divide & Conquer',
    intuition:
      'Partitioning puts one pivot in its final sorted index. Unlike Quicksort, we only recurse into the single side containing index k, dropping average runtime from O(n log n) to O(n).',
    whenToUse: [
      'Finding k-th largest/smallest without sorting the whole array.',
      'Median finding when a heap or full sort is slower than linear.',
    ],
    steps: [
      'Convert k-th largest to target index t = len(nums) - k.',
      'Partition around a random pivot so smaller values sit left and larger sit right.',
      'Narrow lo or hi to the half holding t until pivot index == t.',
    ],
    time: 'O(n) average (O(n^2) worst case, mitigated with random pivot).',
    space: 'O(1) iterative in-place.',
    code: `import random

def kth_largest(nums: list[int], k: int) -> int:
    target = len(nums) - k
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        p_idx = random.randint(lo, hi)
        nums[p_idx], nums[hi] = nums[hi], nums[p_idx]
        pivot, store = nums[hi], lo
        for i in range(lo, hi):
            if nums[i] < pivot:
                nums[store], nums[i] = nums[i], nums[store]
                store += 1
        nums[store], nums[hi] = nums[hi], nums[store]
        if store == target:
            return nums[store]
        if store < target:
            lo = store + 1
        else:
            hi = store - 1
    raise ValueError('k out of range')`,
  },
  {
    id: 'backtracking',
    name: 'Backtracking (Choose / Explore / Undo)',
    category: 'Recursion',
    intuition:
      'Build a partial candidate step by step, recurse to explore choices, and undo the last choice on return so one mutable path buffer explores the entire decision tree cleanly.',
    whenToUse: [
      'Generating all subsets, permutations, combinations, or valid placements.',
      'Constraint satisfaction (N-Queens, Sudoku, Word Search).',
    ],
    steps: [
      'Record a snapshot of the current path when reaching a valid state.',
      'Loop over remaining choices starting from start (to avoid duplicates).',
      'Append choice, recurse with i + 1, then pop to restore state.',
    ],
    time: 'O(n * 2^n) for subsets — each subset is copied once.',
    space: 'O(n) auxiliary recursion stack and path buffer.',
    code: `def subsets(nums: list[int]) -> list[list[int]]:
    out: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        out.append(path.copy())
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return out`,
  },
  {
    id: 'prefix-sum-map',
    name: 'Prefix Sum + Hash Map',
    category: 'Arrays / Hashing',
    intuition:
      'A subarray nums[l..r] sums to k exactly when prefix[r] - prefix[l - 1] == k. Storing how often each prefix sum appeared turns a nested O(n^2) scan into one O(n) pass.',
    whenToUse: [
      'Count subarrays summing to k when negatives break sliding window.',
      'Longest subarray with equal 0s and 1s or divisible sum.',
    ],
    steps: [
      'Seed counts = {0: 1} to handle subarrays starting at index 0.',
      'Accumulate prefix += x and add counts.get(prefix - k, 0) to the answer.',
      'Increment counts[prefix] after querying so the current element is not paired with itself.',
    ],
    time: 'O(n) — one pass with O(1) average map lookups.',
    space: 'O(n) — up to n distinct prefix sums.',
    code: `def subarray_sum(nums: list[int], k: int) -> int:
    counts = {0: 1}
    prefix = ans = 0
    for x in nums:
        prefix += x
        ans += counts.get(prefix - k, 0)
        counts[prefix] = counts.get(prefix, 0) + 1
    return ans`,
  },
]

function daySeed(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
}

/** Deterministic classic DSA algorithm for a calendar date. */
export function dailyAlgoFor(iso: string): FamousDsaAlgo {
  const idx = ((daySeed(iso) % FAMOUS_DSA_ALGOS.length) + FAMOUS_DSA_ALGOS.length) % FAMOUS_DSA_ALGOS.length
  return FAMOUS_DSA_ALGOS[idx]
}

const POTD_POOL: readonly DsaProblem[] = (() => {
  const rich = dsaProblems.filter((p) => p.signal && p.approach && p.solution && p.complexity)
  if (rich.length > 0) return rich
  return dsaProblems.filter((p) => p.approach && p.solution)
})()

/** Deterministic Problem of the Day with intuition, approach, complexity, and Python solution. */
export function dailyPotdFor(iso: string): DsaProblem {
  const pool = POTD_POOL.length > 0 ? POTD_POOL : dsaProblems
  const idx = ((daySeed(iso) % pool.length) + pool.length) % pool.length
  return pool[idx]
}
