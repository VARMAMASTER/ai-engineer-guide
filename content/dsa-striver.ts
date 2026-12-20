import type { DsaProblem } from '@/lib/content/schema'

/**
 * High-signal problems from Striver's SDE Sheet & A2Z DSA Sheet
 * expanding the core 150 bank without duplicating any existing LeetCode ID.
 */
export const striverDsaProblems: DsaProblem[] = [
  {
    id: 'dsa-75-sort-colors',
    patternId: 'dsap-arrays-hashing',
    name: 'Sort Colors',
    leetcodeNumber: 75,
    url: 'https://leetcode.com/problems/sort-colors/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 25,
    signal: 'Only three distinct values (0, 1, 2) need sorting in-place in one pass — Dutch National Flag three-way partition.',
    approach: `Maintain three regions with pointers low, mid, and high: [0..low-1] holds 0s,
[low..mid-1] holds 1s, [high+1..n-1] holds 2s, and [mid..high] is unknown.
Inspect nums[mid]: swap 0s to low (advance both), advance mid on 1, and swap 2s
to high (shrink high only, because the swapped-in element is still unexamined).`,
    solution: `def sort_colors(nums: list[int]) -> None:
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1`,
    complexity: {
      time: 'O(n) — each iteration either advances mid or decrements high, so at most n steps.',
      space: 'O(1) — three integer indices sorting the array strictly in-place.',
    },
    followUps: [
      'Why does mid not increment when swapping nums[mid] == 2 with nums[high]?',
      'How would you generalize this if there were k distinct categories instead of 3?',
    ],
  },
  {
    id: 'dsa-31-next-permutation',
    patternId: 'dsap-arrays-hashing',
    name: 'Next Permutation',
    leetcodeNumber: 31,
    url: 'https://leetcode.com/problems/next-permutation/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 30,
    signal: 'Find the lexicographically next arrangement in-place by modifying the rightmost decreasing suffix.',
    approach: `Scan from right to left to find the first pivot index i where nums[i] < nums[i + 1].
If none exists, the array is the largest permutation, so reverse it whole.
Otherwise, find the rightmost element > nums[i] in the suffix, swap them, and
reverse the suffix [i+1..] so it becomes the smallest ascending tail.`,
    solution: `def next_permutation(nums: list[int]) -> None:
    n = len(nums)
    pivot = n - 2
    while pivot >= 0 and nums[pivot] >= nums[pivot + 1]:
        pivot -= 1

    if pivot >= 0:
        j = n - 1
        while nums[j] <= nums[pivot]:
            j -= 1
        nums[pivot], nums[j] = nums[j], nums[pivot]

    left, right = pivot + 1, n - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1`,
    complexity: {
      time: 'O(n) — at most three linear passes from the right (pivot scan, swap scan, suffix reverse).',
      space: 'O(1) — all swaps and reversals happen directly inside the input array.',
    },
    followUps: [
      'Why is reversing the suffix sufficient instead of sorting it after the swap?',
      'How would you implement previous permutation using the symmetric invariant?',
    ],
  },
  {
    id: 'dsa-118-pascals-triangle',
    patternId: 'dsap-arrays-hashing',
    name: "Pascal's Triangle",
    leetcodeNumber: 118,
    url: 'https://leetcode.com/problems/pascals-triangle/',
    difficulty: 'easy',
    core: false,
    companies: ['amazon'],
    minutes: 20,
    signal: 'Each row starts and ends with 1, and every interior cell is the sum of the two values directly above it.',
    approach: `Build row by row from 0 to numRows - 1. Start each row with 1s of length r + 1,
and fill interior indices j from 1 to r - 1 as prev[j - 1] + prev[j].`,
    solution: `def generate_pascals_triangle(num_rows: int) -> list[list[int]]:
    triangle: list[list[int]] = []
    for r in range(num_rows):
        row = [1] * (r + 1)
        for j in range(1, r):
            row[j] = triangle[r - 1][j - 1] + triangle[r - 1][j]
        triangle.append(row)
    return triangle`,
    complexity: {
      time: 'O(n^2) — generating n rows computes 1 + 2 + ... + n = n(n + 1)/2 entries.',
      space: 'O(n^2) — storing the full triangle output; O(n) extra if only the last row is needed.',
    },
    followUps: [
      'How do you compute a single cell (row r, col c) in O(c) time using nCr without building the triangle?',
      'How would you return only the kth row using O(k) total space?',
    ],
  },
  {
    id: 'dsa-560-subarray-sum-equals-k',
    patternId: 'dsap-arrays-hashing',
    name: 'Subarray Sum Equals K',
    leetcodeNumber: 560,
    url: 'https://leetcode.com/problems/subarray-sum-equals-k/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 25,
    signal: 'Negatives break sliding window — count prefix sums equal to (running_sum - k) with a hash map.',
    approach: `A subarray (i..j] sums to k iff prefix[j] - prefix[i] == k, i.e. prefix[i] == prefix[j] - k.
Maintain a map of prefix-sum frequencies seeded with {0: 1} for empty prefix,
and at each step add counts[running - k] before incrementing counts[running].`,
    solution: `def subarray_sum(nums: list[int], k: int) -> int:
    counts = {0: 1}
    running = 0
    total = 0
    for x in nums:
        running += x
        total += counts.get(running - k, 0)
        counts[running] = counts.get(running, 0) + 1
    return total`,
    complexity: {
      time: 'O(n) — one linear pass with O(1) average hash map lookup and update per element.',
      space: 'O(n) — up to n + 1 distinct prefix sums stored in the frequency map.',
    },
    followUps: [
      'Why does sliding window fail here when nums contains negative numbers or zeros?',
      'How does the invariant change if you want the longest subarray summing to k instead of the count?',
    ],
  },
  {
    id: 'dsa-18-4sum',
    patternId: 'dsap-two-pointers',
    name: '4Sum',
    leetcodeNumber: 18,
    url: 'https://leetcode.com/problems/4sum/',
    difficulty: 'medium',
    core: false,
    companies: ['amazon', 'meta'],
    minutes: 30,
    signal: 'Unique quadruplets summing to target — sort, fix two outer indices with duplicate skips, then converge two pointers.',
    approach: `Sort nums ascending. Fix i and j in nested loops, skipping duplicate values
for both i and j so no identical quadruplet is emitted twice. For each (i, j),
run converging two pointers lo = j + 1 and hi = n - 1 looking for target - nums[i] - nums[j].`,
    solution: `def four_sum(nums: list[int], target: int) -> list[list[int]]:
    nums.sort()
    n = len(nums)
    res: list[list[int]] = []
    for i in range(n - 3):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and nums[j] == nums[j - 1]:
                continue
            lo, hi = j + 1, n - 1
            while lo < hi:
                total = nums[i] + nums[j] + nums[lo] + nums[hi]
                if total == target:
                    res.append([nums[i], nums[j], nums[lo], nums[hi]])
                    lo += 1
                    hi -= 1
                    while lo < hi and nums[lo] == nums[lo - 1]:
                        lo += 1
                    while lo < hi and nums[hi] == nums[hi + 1]:
                        hi -= 1
                elif total < target:
                    lo += 1
                else:
                    hi -= 1
    return res`,
    complexity: {
      time: 'O(n^3) — two outer loops over O(n^2) pairs, each scanned linearly by converging pointers.',
      space: 'O(1) — constant pointer state beyond the output list and Timsort stack.',
    },
    followUps: [
      'How would you generalize this cleanly to a recursive kSum(k, start, target) helper?',
      'What pruning checks on min/max possible sums let you break early in the outer loops?',
    ],
  },
  {
    id: 'dsa-26-remove-duplicates-from-sorted-array',
    patternId: 'dsap-two-pointers',
    name: 'Remove Duplicates from Sorted Array',
    leetcodeNumber: 26,
    url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/',
    difficulty: 'easy',
    core: false,
    companies: ['meta', 'amazon'],
    minutes: 15,
    signal: 'In-place compaction of a sorted array using a slow write cursor and a fast read cursor.',
    approach: `Keep write = 1 for the next unique slot. Scan read from 1 to n - 1: whenever
nums[read] differs from nums[write - 1], copy nums[read] to nums[write] and
increment write. Return write as the count of unique elements.`,
    solution: `def remove_duplicates(nums: list[int]) -> int:
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write`,
    complexity: {
      time: 'O(n) — single forward scan with the fast read pointer across all n elements.',
      space: 'O(1) — mutates the input array in-place using only two integer indices.',
    },
    followUps: [
      'How does the condition change if each unique value is allowed to appear at most twice (LC 80)?',
      'What if the input array were unsorted and order did not need to be preserved?',
    ],
  },
  {
    id: 'dsa-1004-max-consecutive-ones-iii',
    patternId: 'dsap-sliding-window',
    name: 'Max Consecutive Ones III',
    leetcodeNumber: 1004,
    url: 'https://leetcode.com/problems/max-consecutive-ones-iii/',
    difficulty: 'medium',
    core: false,
    companies: ['meta', 'google', 'amazon'],
    minutes: 25,
    signal: 'Longest contiguous subarray with at most k zeros — classic variable-size sliding window.',
    approach: `Expand right across nums, counting zeros inside the window [left..right].
Whenever zeros > k, shrink left forward until zeros <= k again (or shift left
by 1 per step so the window size stays monotonic). Track the max width.`,
    solution: `def longest_ones(nums: list[int], k: int) -> int:
    left = 0
    zeros = 0
    best = 0
    for right, val in enumerate(nums):
        if val == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
    complexity: {
      time: 'O(n) — both left and right pointers advance monotonically at most n times each.',
      space: 'O(1) — only integer counters for window bounds, zero count, and best length.',
    },
    followUps: [
      'How can you avoid the inner while loop so left moves at most once per step (non-shrinking window)?',
      'How would you solve this if nums arrived as a stream and you could only store k indices?',
    ],
  },
  {
    id: 'dsa-496-next-greater-element-i',
    patternId: 'dsap-stack',
    name: 'Next Greater Element I',
    leetcodeNumber: 496,
    url: 'https://leetcode.com/problems/next-greater-element-i/',
    difficulty: 'easy',
    core: false,
    companies: ['amazon'],
    minutes: 20,
    signal: 'Precompute each element’s next greater value in nums2 in one pass with a monotonic decreasing stack.',
    approach: `Walk nums2 while keeping a monotonic decreasing stack of values waiting for
a larger element. Whenever x > stack[-1], pop top and record next_greater[top] = x.
Finally map each value in nums1 via next_greater.get(v, -1).`,
    solution: `def next_greater_element(nums1: list[int], nums2: list[int]) -> list[int]:
    next_greater: dict[int, int] = {}
    stack: list[int] = []
    for x in nums2:
        while stack and stack[-1] < x:
            next_greater[stack.pop()] = x
        stack.append(x)
    return [next_greater.get(v, -1) for v in nums1]`,
    complexity: {
      time: 'O(n + m) — every element of nums2 is pushed and popped at most once, plus O(len(nums1)) lookup.',
      space: 'O(m) — the monotonic stack and next-greater map hold at most len(nums2) entries.',
    },
    followUps: [
      'How does the algorithm change when the array is circular (Next Greater Element II, LC 503)?',
      'What changes if duplicates are allowed in nums2?',
    ],
  },
  {
    id: 'dsa-540-single-element-in-a-sorted-array',
    patternId: 'dsap-binary-search',
    name: 'Single Element in a Sorted Array',
    leetcodeNumber: 540,
    url: 'https://leetcode.com/problems/single-element-in-a-sorted-array/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 25,
    signal: 'Sorted pairs align on (even, odd) indices before the single element and shift to (odd, even) after it.',
    approach: `Binary search on lo = 0, hi = len(nums) - 1. Force mid to be even (if mid is odd,
mid -= 1). If nums[mid] == nums[mid + 1], the pair is intact so the single element
must be to the right (lo = mid + 2); otherwise it is at or left of mid (hi = mid).`,
    solution: `def single_non_duplicate(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid % 2 == 1:
            mid -= 1
        if nums[mid] == nums[mid + 1]:
            lo = mid + 2
        else:
            hi = mid
    return nums[lo]`,
    complexity: {
      time: 'O(log n) — search interval halves on every iteration.',
      space: 'O(1) — only three integer indices used during binary search.',
    },
    followUps: [
      'Why is forcing mid to an even index cleaner than checking both odd and even parities separately?',
      'Could you solve this in O(log n) if the array were unsorted?',
    ],
  },
  {
    id: 'dsa-1011-capacity-to-ship-packages-within-d-days',
    patternId: 'dsap-binary-search',
    name: 'Capacity To Ship Packages Within D Days',
    leetcodeNumber: 1011,
    url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 25,
    signal: 'Minimum feasible ship capacity preserving package order — monotonic binary search on the answer.',
    approach: `The minimum possible capacity is max(weights) and the maximum needed is sum(weights).
Binary search that range: for a candidate capacity cap, greedily pack weights in
order onto days and check if days_needed <= days.`,
    solution: `def ship_within_days(weights: list[int], days: int) -> int:
    lo, hi = max(weights), sum(weights)

    def can_ship(cap: int) -> bool:
        used_days, cur = 1, 0
        for w in weights:
            if cur + w > cap:
                used_days += 1
                cur = 0
            cur += w
        return used_days <= days

    while lo < hi:
        mid = (lo + hi) // 2
        if can_ship(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    complexity: {
      time: 'O(n log(sum(weights))) — binary search over the capacity range times an O(n) greedy check.',
      space: 'O(1) — constant scalar variables without allocating auxiliary arrays.',
    },
    followUps: [
      'Why must lo start at max(weights) rather than 1?',
      'How is this problem structurally identical to Split Array Largest Sum (LC 410)?',
    ],
  },
  {
    id: 'dsa-160-intersection-of-two-linked-lists',
    patternId: 'dsap-linked-list',
    name: 'Intersection of Two Linked Lists',
    leetcodeNumber: 160,
    url: 'https://leetcode.com/problems/intersection-of-two-linked-lists/',
    difficulty: 'easy',
    core: false,
    companies: ['meta', 'amazon'],
    minutes: 20,
    signal: 'Two pointers switching heads at null equalize the path lengths (lenA + lenB) without measuring lengths.',
    approach: `Advance pointer a from headA and b from headB. When either reaches None,
redirect it to the other list’s head. Both pointers travel exactly lenA + lenB
steps and therefore meet either at the intersection node or simultaneously at None.`,
    solution: `def get_intersection_node(head_a, head_b):
    a, b = head_a, head_b
    while a is not b:
        a = a.next if a else head_b
        b = b.next if b else head_a
    return a`,
    complexity: {
      time: 'O(m + n) — each pointer traverses at most both list lengths before meeting or hitting None.',
      space: 'O(1) — two pointer references, avoiding any hash set of visited nodes.',
    },
    followUps: [
      'Why does the loop still terminate cleanly when the two lists do not intersect?',
      'What happens if one of the linked lists contains a cycle?',
    ],
  },
  {
    id: 'dsa-234-palindrome-linked-list',
    patternId: 'dsap-linked-list',
    name: 'Palindrome Linked List',
    leetcodeNumber: 234,
    url: 'https://leetcode.com/problems/palindrome-linked-list/',
    difficulty: 'easy',
    core: false,
    companies: ['meta', 'amazon'],
    minutes: 20,
    signal: 'Find the midpoint with slow/fast, reverse the second half in-place, and compare both halves.',
    approach: `Use slow/fast pointers to reach the middle of the list. Reverse the second half
from slow onward, then walk two pointers from head and from the reversed tail
comparing values until the second half ends.`,
    solution: `def is_palindrome(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    prev = None
    while slow:
        nxt = slow.next
        slow.next = prev
        prev = slow
        slow = nxt

    left, right = head, prev
    while right:
        if left.val != right.val:
            return False
        left = left.next
        right = right.next
    return True`,
    complexity: {
      time: 'O(n) — one pass to find middle, one to reverse half, and one to compare.',
      space: 'O(1) — reversal is done in-place using pointer variables.',
    },
    followUps: [
      'How would you restore the original linked list structure before returning?',
      'Why can recursion not achieve true O(1) space here?',
    ],
  },
  {
    id: 'dsa-103-binary-tree-zigzag-level-order-traversal',
    patternId: 'dsap-trees',
    name: 'Binary Tree Zigzag Level Order Traversal',
    leetcodeNumber: 103,
    url: 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/',
    difficulty: 'medium',
    core: false,
    companies: ['meta', 'amazon'],
    minutes: 20,
    signal: 'Standard BFS level order with alternating left-to-right and right-to-left row collection.',
    approach: `Run BFS with a deque. For each level, collect values into a fixed-size list
of length level_size, filling index i on even levels and (level_size - 1 - i) on
odd levels so we never need a post-hoc reverse.`,
    solution: `from collections import deque

def zigzag_level_order(root) -> list[list[int]]:
    if not root:
        return []
    res: list[list[int]] = []
    q = deque([root])
    left_to_right = True
    while q:
        size = len(q)
        row = [0] * size
        for i in range(size):
            node = q.popleft()
            idx = i if left_to_right else size - 1 - i
            row[idx] = node.val
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(row)
        left_to_right = not left_to_right
    return res`,
    complexity: {
      time: 'O(n) — every node is enqueued and dequeued once and written directly to its slot.',
      space: 'O(n) — the BFS queue holds at most the widest level of the tree (up to n/2 nodes).',
    },
    followUps: [
      'How would you write this using two stacks instead of a queue and a direction flag?',
      'How does BFS compare to a DFS approach that passes depth as a parameter?',
    ],
  },
  {
    id: 'dsa-236-lowest-common-ancestor-of-a-binary-tree',
    patternId: 'dsap-trees',
    name: 'Lowest Common Ancestor of a Binary Tree',
    leetcodeNumber: 236,
    url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta', 'amazon'],
    minutes: 25,
    signal: 'Unlike a BST, values do not guide the search — recurse both subtrees and return the split node.',
    approach: `If root is None, p, or q, return root immediately. Otherwise recurse into
left and right. If both subtrees return non-null nodes, root is the split point
(LCA); otherwise propagate whichever side is non-null.`,
    solution: `def lowest_common_ancestor(root, p, q):
    if root is None or root is p or root is q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left if left else right`,
    complexity: {
      time: 'O(n) — visits each node at most once in the worst case when p and q are deep.',
      space: 'O(h) — recursion call stack proportional to tree height h (O(n) skewed, O(log n) balanced).',
    },
    followUps: [
      'What changes if p or q is not guaranteed to exist in the tree?',
      'How do you find the LCA in O(1) extra space if every node has a parent pointer (LC 1650)?',
    ],
  },
  {
    id: 'dsa-37-sudoku-solver',
    patternId: 'dsap-backtracking',
    name: 'Sudoku Solver',
    leetcodeNumber: 37,
    url: 'https://leetcode.com/problems/sudoku-solver/',
    difficulty: 'hard',
    core: false,
    companies: ['google', 'amazon'],
    minutes: 40,
    signal: 'Constraint satisfaction backtracking on empty cells using O(1) row, column, and 3x3 box sets.',
    approach: `Pre-populate 9 row sets, 9 col sets, and 9 box sets (indexed by (r // 3) * 3 + c // 3)
plus a list of empty coordinates. Backtrack over empty cells trying digits '1'..'9'
that are unused in all three sets; undo and try the next digit on dead ends.`,
    solution: `def solve_sudoku(board: list[list[str]]) -> None:
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    empties: list[tuple[int, int]] = []

    for r in range(9):
        for c in range(9):
            ch = board[r][c]
            if ch == '.':
                empties.append((r, c))
            else:
                rows[r].add(ch)
                cols[c].add(ch)
                boxes[(r // 3) * 3 + c // 3].add(ch)

    def backtrack(idx: int) -> bool:
        if idx == len(empties):
            return True
        r, c = empties[idx]
        b = (r // 3) * 3 + c // 3
        for d in '123456789':
            if d not in rows[r] and d not in cols[c] and d not in boxes[b]:
                board[r][c] = d
                rows[r].add(d); cols[c].add(d); boxes[b].add(d)
                if backtrack(idx + 1):
                    return True
                board[r][c] = '.'
                rows[r].remove(d); cols[c].remove(d); boxes[b].remove(d)
        return False

    backtrack(0)`,
    complexity: {
      time: 'O(9^m) — worst-case exponential in the number of empty cells m, heavily pruned by constraint sets.',
      space: 'O(m) — recursion depth and fixed-size 9x9 constraint sets.',
    },
    followUps: [
      'How does Minimum Remaining Values (MRV — picking the cell with fewest candidates first) speed this up?',
      'How can you replace the 27 Python sets with 27 9-bit integer bitmasks?',
    ],
  },
  {
    id: 'dsa-785-is-graph-bipartite',
    patternId: 'dsap-graphs',
    name: 'Is Graph Bipartite?',
    leetcodeNumber: 785,
    url: 'https://leetcode.com/problems/is-graph-bipartite/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'meta'],
    minutes: 25,
    signal: '2-coloring every connected component with BFS/DFS — an odd-length cycle causes a color conflict.',
    approach: `Maintain color[i] in {-1 (unvisited), 0, 1}. Loop over all nodes (the graph may
be disconnected): if unvisited, start BFS with color 0 and assign opposite colors
(1 - color[u]) to neighbors. Any neighbor already sharing color[u] proves non-bipartite.`,
    solution: `from collections import deque

def is_bipartite(graph: list[list[int]]) -> bool:
    n = len(graph)
    color = [-1] * n
    for start in range(n):
        if color[start] != -1:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,
    complexity: {
      time: 'O(V + E) — each vertex is colored once and each undirected edge is checked twice.',
      space: 'O(V) — color array and BFS queue hold at most V vertices.',
    },
    followUps: [
      'Why is a graph bipartite if and only if it contains no odd-length cycle?',
      'Why must the outer loop iterate over every vertex 0..n-1 instead of starting only at 0?',
    ],
  },
  {
    id: 'dsa-547-number-of-provinces',
    patternId: 'dsap-graphs',
    name: 'Number of Provinces',
    leetcodeNumber: 547,
    url: 'https://leetcode.com/problems/number-of-provinces/',
    difficulty: 'medium',
    core: false,
    companies: ['amazon', 'google'],
    minutes: 20,
    signal: 'Connected components in an n x n adjacency matrix — count DFS/BFS launches across unvisited cities.',
    approach: `Track visited cities in a boolean array. For each city i from 0 to n - 1, if
not visited, increment provinces and run DFS/BFS across row isConnected[city]
to mark all reachable cities in that component.`,
    solution: `def find_circle_num(is_connected: list[list[int]]) -> int:
    n = len(is_connected)
    visited = [False] * n
    provinces = 0

    def dfs(city: int) -> None:
        visited[city] = True
        for nxt in range(n):
            if is_connected[city][nxt] == 1 and not visited[nxt]:
                dfs(nxt)

    for i in range(n):
        if not visited[i]:
            provinces += 1
            dfs(i)
    return provinces`,
    complexity: {
      time: 'O(n^2) — scanning the n x n adjacency matrix row for each of the n cities.',
      space: 'O(n) — visited array and DFS recursion stack of depth at most n.',
    },
    followUps: [
      'How would you implement this with Union-Find (Disjoint Set Union) with path compression?',
      'If edges arrive dynamically as a stream rather than an adjacency matrix, which approach wins?',
    ],
  },
  {
    id: 'dsa-368-largest-divisible-subset',
    patternId: 'dsap-dp-1d',
    name: 'Largest Divisible Subset',
    leetcodeNumber: 368,
    url: 'https://leetcode.com/problems/largest-divisible-subset/',
    difficulty: 'medium',
    core: false,
    companies: ['google'],
    minutes: 30,
    signal: 'Sort first so divisibility is transitive, then run LIS-style DP with parent pointers to reconstruct.',
    approach: `Sort nums ascending. If a < b < c and b % a == 0 and c % b == 0, then c % a == 0.
Compute dp[i] = length of longest divisible subset ending at i, tracking prev[i]
to reconstruct the actual subset backwards from the argmax index.`,
    solution: `def largest_divisible_subset(nums: list[int]) -> list[int]:
    nums.sort()
    n = len(nums)
    dp = [1] * n
    prev = [-1] * n
    best_idx = 0

    for i in range(n):
        for j in range(i):
            if nums[i] % nums[j] == 0 and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
                prev[i] = j
        if dp[i] > dp[best_idx]:
            best_idx = i

    res: list[int] = []
    cur = best_idx
    while cur != -1:
        res.append(nums[cur])
        cur = prev[cur]
    return res[::-1]`,
    complexity: {
      time: 'O(n^2) — sorting takes O(n log n) followed by nested DP transitions over pairs (j < i).',
      space: 'O(n) — dp and prev arrays of length n plus the reconstructed subset.',
    },
    followUps: [
      'Why does sorting allow us to check only nums[i] % nums[j] == 0 instead of every pair in the subset?',
      'How does this problem relate structurally to Longest Increasing Subsequence (LC 300)?',
    ],
  },
  {
    id: 'dsa-64-minimum-path-sum',
    patternId: 'dsap-dp-2d',
    name: 'Minimum Path Sum',
    leetcodeNumber: 64,
    url: 'https://leetcode.com/problems/minimum-path-sum/',
    difficulty: 'medium',
    core: false,
    companies: ['google', 'amazon'],
    minutes: 25,
    signal: 'Grid DP moving only right or down — each cell adds min(top, left) in O(n) rolling-row space.',
    approach: `Keep a 1D rolling dp array of length cols. Initialize the first row by
prefix sums, then for each subsequent row update dp[0] += grid[r][0] and
dp[c] = grid[r][c] + min(dp[c], dp[c - 1]).`,
    solution: `def min_path_sum(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dp = [0] * cols
    dp[0] = grid[0][0]
    for c in range(1, cols):
        dp[c] = dp[c - 1] + grid[0][c]

    for r in range(1, rows):
        dp[0] += grid[r][0]
        for c in range(1, cols):
            dp[c] = grid[r][c] + min(dp[c], dp[c - 1])
    return dp[-1]`,
    complexity: {
      time: 'O(m * n) — visits every grid cell once to compute its minimum path cost.',
      space: 'O(n) — rolling 1D array of width cols instead of an m x n table.',
    },
    followUps: [
      'How would you reconstruct the actual minimum-cost path of coordinates?',
      'What changes if negative cell values and 4-directional movement are allowed (Dijkstra vs DP)?',
    ],
  },
  {
    id: 'dsa-29-divide-two-integers',
    patternId: 'dsap-bit-manipulation',
    name: 'Divide Two Integers',
    leetcodeNumber: 29,
    url: 'https://leetcode.com/problems/divide-two-integers/',
    difficulty: 'medium',
    core: false,
    companies: ['meta', 'amazon'],
    minutes: 30,
    signal: 'Division without *, /, or % — subtract the largest power-of-two multiple of divisor via bit shifts.',
    approach: `Handle the single 32-bit overflow case (-2^31 // -1) and track the output sign.
Work with positive magnitudes: while a >= b, find the largest shift k where
(b << k) <= a, subtract (b << k) from a, and add (1 << k) to quotient.`,
    solution: `def divide_two_integers(dividend: int, divisor: int) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -(2**31)
    if dividend == INT_MIN and divisor == -1:
        return INT_MAX

    negative = (dividend < 0) ^ (divisor < 0)
    a, b = abs(dividend), abs(divisor)
    quotient = 0

    while a >= b:
        shift = 0
        while a >= (b << (shift + 1)):
            shift += 1
        a -= b << shift
        quotient += 1 << shift

    return -quotient if negative else quotient`,
    complexity: {
      time: 'O(log^2 n) — outer loop runs O(log n) times and inner doubling shift takes O(log n).',
      space: 'O(1) — only scalar integer registers used for shifts and quotient.',
    },
    followUps: [
      'Can you bring the time down to strictly O(log n) by scanning bit positions 31 down to 0 once?',
      'Why is INT_MIN / -1 the only signed 32-bit overflow case?',
    ],
  },
]
