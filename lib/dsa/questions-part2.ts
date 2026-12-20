import type { DsaQuestionPrompt } from './questions'

export const MORE_CURATED_QUESTIONS: Record<string, DsaQuestionPrompt> = {
  'dsa-271-encode-and-decode-strings': {
    statement:
      'Design an algorithm to encode a list of strings into a single string and decode it back to the exact original list, even when strings contain any characters including delimiters.',
    example: '["lint","co#de","love"] -> encoded -> ["lint","co#de","love"]',
    framings: [
      'Direct: "Length-prefix each string (e.g., 4#lint) so arbitrary characters never collide with delimiters."',
      'System framing: "Wire framing protocol for length-delimited messages."',
    ],
  },
  'dsa-36-valid-sudoku': {
    statement:
      'Determine if a 9x9 Sudoku board is valid: each row, each column, and each 3x3 sub-box must contain digits 1-9 without repetition (empty cells are ".").',
    example: 'Row/col/box sets track seen digits -> true if no duplicates',
    framings: [
      'Direct: "Validate board constraints in one pass using 27 hash sets or bitmasks."',
      'Index math cue: "Box index is (r // 3, c // 3)."',
    ],
  },
  'dsa-167-two-sum-ii-input-array-is-sorted': {
    statement:
      'Given a 1-indexed sorted array numbers and target, return [i, j] (1-indexed) such that numbers[i-1] + numbers[j-1] == target using O(1) extra space.',
    example: 'numbers = [2,7,11,15], target = 9 -> [1, 2]',
    framings: [
      'Direct: "Two Sum on a sorted array with O(1) space."',
      'Pointer invariant: "Move left inward when sum < target; right inward when sum > target."',
    ],
  },
  'dsa-42-trapping-rain-water': {
    statement:
      'Given n non-negative integers representing an elevation map where each bar has width 1, compute how much water it can trap after raining.',
    example: 'height = [0,1,0,2,1,0,1,3,2,1,2,1] -> 6',
    framings: [
      'Direct: "Sum min(maxLeft[i], maxRight[i]) - height[i] across all indices in O(n) time, O(1) space."',
      'Pointer cue: "Advance whichever side currently has the smaller boundary max."',
    ],
  },
  'dsa-424-longest-repeating-character-replacement': {
    statement:
      'Given a string s and integer k, return the length of the longest substring containing the same letter after replacing at most k characters.',
    example: 's = "AABABBA", k = 1 -> 4 ("AABA" -> "AAAA")',
    framings: [
      'Direct: "Longest window where (windowLen - maxFreq) <= k."',
      'Optimization cue: "maxFreq only needs to grow; never recompute max over 26 letters on shrink."',
    ],
  },
  'dsa-567-permutation-in-string': {
    statement:
      'Given two strings s1 and s2, return true if s2 contains a permutation of s1 as a contiguous substring.',
    example: 's1 = "ab", s2 = "eidbaooo" -> true ("ba")',
    framings: [
      'Direct: "Fixed-size sliding window of length len(s1) matching character frequencies."',
      'Same family: "Find All Anagrams in a String."',
    ],
  },
  'dsa-239-sliding-window-maximum': {
    statement:
      'Given an integer array nums and window size k, return the maximum element in each sliding window of size k from left to right in O(n) time.',
    example: 'nums = [1,3,-1,-3,5,3,6,7], k = 3 -> [3,3,5,5,6,7]',
    framings: [
      'Direct: "Maintain a monotonic decreasing deque of indices inside [i-k+1..i]."',
      'Trap framing: "A heap is O(n log n); why does a deque achieve O(n)?"',
    ],
  },
  'dsa-155-min-stack': {
    statement:
      'Design a stack supporting push, pop, top, and getMin (retrieving the minimum element) all in O(1) time.',
    example: 'push(-2), push(0), push(-3), getMin()->-3, pop(), getMin()->-2',
    framings: [
      'Direct: "Track running minimum per stack frame so pop restores previous min in O(1)."',
      'Space trick: "Store (val, current_min) pairs or an auxiliary min stack."',
    ],
  },
  'dsa-150-evaluate-reverse-polish-notation': {
    statement:
      'Evaluate an arithmetic expression in Reverse Polish Notation (postfix) with +, -, *, / (division truncates toward zero).',
    example: '["2","1","+","3","*"] -> 9  |  ["4","13","5","/","+"] -> 6',
    framings: [
      'Direct: "Evaluate postfix tokens using a value stack."',
      'Python pitfall: "int(a / b) truncates toward zero, whereas // floors negative numbers."',
    ],
  },
  'dsa-22-generate-parentheses': {
    statement:
      'Given n pairs of parentheses, generate all combinations of well-formed parentheses.',
    example: 'n = 3 -> ["((()))","(()())","(())()","()(())","()()()"]',
    framings: [
      'Direct: "Backtrack with open_used < n and close_used < open_used."',
      'Constraint cue: "Never place a closing bracket unless open_used > close_used."',
    ],
  },
  'dsa-853-car-fleet': {
    statement:
      'Given target mile, positions[], and speeds[] of n cars on a single-lane road (no passing), return how many car fleets arrive at target.',
    example: 'target = 12, pos = [10,8,0,5,3], speed = [2,4,1,1,3] -> 3',
    framings: [
      'Direct: "Sort by start position descending and count strictly increasing arrival times."',
      'Disguised: "If a trailing car arrives in <= time of the car ahead, they merge into one fleet."',
    ],
  },
  'dsa-84-largest-rectangle-in-histogram': {
    statement:
      'Given an array heights representing histogram bar heights of width 1, return the area of the largest rectangle inside the histogram.',
    example: 'heights = [2,1,5,6,2,3] -> 10 (bars 5 and 6)',
    framings: [
      'Direct: "Monotonic increasing stack finding left/right first smaller bar for each height in O(n)."',
      'Sentinel trick: "Append height 0 at the end to flush remaining bars cleanly."',
    ],
  },
  'dsa-74-search-a-2d-matrix': {
    statement:
      'Search for target in an m x n matrix where each row is sorted ascending and the first element of each row exceeds the last element of the previous row, in O(log(m*n)) time.',
    example: 'matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3 -> true',
    framings: [
      'Direct: "Treat the m x n matrix as a flattened 1D sorted array of length m * n."',
      'Index mapping: "mid -> (mid // cols, mid % cols)."',
    ],
  },
  'dsa-153-find-minimum-in-rotated-sorted-array': {
    statement:
      'Given a sorted array of unique elements rotated at an unknown pivot, return the minimum element in O(log n) time.',
    example: 'nums = [3,4,5,1,2] -> 1',
    framings: [
      'Direct: "Compare nums[mid] with nums[hi] to decide which half holds the inflection point."',
      'Boundary cue: "Use lo < hi and shrink hi = mid when nums[mid] <= nums[hi]."',
    ],
  },
  'dsa-981-time-based-key-value-store': {
    statement:
      'Design a time-based key-value store supporting set(key, value, timestamp) and get(key, timestamp) returning the value with the largest timestamp <= given timestamp.',
    example: 'set("foo","bar",1); get("foo",1)->"bar"; get("foo",3)->"bar"',
    framings: [
      'Direct: "Append (timestamp, value) per key and binary search (bisect_right) on timestamps."',
      'Real-world: "Versioned config store / time-travel KV lookup."',
    ],
  },
  'dsa-4-median-of-two-sorted-arrays': {
    statement:
      'Given two sorted arrays nums1 and nums2 of sizes m and n, return the median of the combined sorted elements in O(log(min(m, n))) time.',
    example: 'nums1 = [1, 3], nums2 = [2] -> 2.0  |  [1, 2], [3, 4] -> 2.5',
    framings: [
      'Direct: "Binary search the partition cut on the smaller array so left half <= right half."',
      'Invariant: "maxLeft1 <= minRight2 and maxLeft2 <= minRight1."',
    ],
  },
  'dsa-143-reorder-list': {
    statement:
      'Reorder a singly linked list L0 -> L1 -> ... -> Ln-1 -> Ln into L0 -> Ln -> L1 -> Ln-1 -> ... in-place without modifying node values.',
    example: '[1,2,3,4,5] -> [1,5,2,4,3]',
    framings: [
      'Direct: "Find middle (slow/fast), reverse second half, and interleave both halves."',
      'Constraint: "Must run in O(n) time and O(1) extra space."',
    ],
  },
  'dsa-19-remove-nth-node-from-end-of-list': {
    statement:
      'Given the head of a linked list, remove the nth node from the end of the list in one pass and return its head.',
    example: 'head = [1,2,3,4,5], n = 2 -> [1,2,3,5]',
    framings: [
      'Direct: "Two pointers separated by n steps behind a dummy node."',
      'Edge case: "Dummy head handles removing the very first node cleanly."',
    ],
  },
  'dsa-138-copy-list-with-random-pointer': {
    statement:
      'Deep-copy a linked list where each node has both a next pointer and a random pointer pointing to any node in the list or null.',
    example: '[[7,null],[13,0],[11,4],[10,2],[1,0]] -> deep clone',
    framings: [
      'Direct: "Two passes with old->new node map, or O(1)-space interleaved cloning."',
      'Trap: "You cannot wire random pointers in a single pass before target nodes exist."',
    ],
  },
  'dsa-2-add-two-numbers': {
    statement:
      'Two non-empty linked lists represent non-negative integers in reverse digit order. Add them and return the sum as a reversed linked list.',
    example: '(2 -> 4 -> 3) + (5 -> 6 -> 4) -> 7 -> 0 -> 8 (342 + 465 = 807)',
    framings: [
      'Direct: "Simulate digit-by-digit addition with carry and dummy head."',
      'Follow-up: "What if digits are stored in forward order?"',
    ],
  },
  'dsa-287-find-the-duplicate-number': {
    statement:
      'Given an array nums of n + 1 integers in [1, n], find the one repeated number without modifying nums and using only O(1) extra space.',
    example: 'nums = [1,3,4,2,2] -> 2',
    framings: [
      'Direct: "Treat i -> nums[i] as a linked list and find the cycle entry with Floyd’s algorithm."',
      'Why-not-set framing: "O(1) space rules out a hash set and immutability rules out sorting/negating."',
    ],
  },
  'dsa-23-merge-k-sorted-lists': {
    statement:
      'Given an array of k sorted linked lists, merge them all into one sorted linked list and return its head.',
    example: '[[1,4,5],[1,3,4],[2,6]] -> [1,1,2,3,4,4,5,6]',
    framings: [
      'Direct: "Maintain a size-k min-heap of active list heads, or divide-and-conquer pairwise merge in O(N log k)."',
      'Real-world: "K-way external merge sort over sorted log shards."',
    ],
  },
  'dsa-25-reverse-nodes-in-k-group': {
    statement:
      'Given a linked list, reverse nodes in groups of k at a time; leave remaining trailing nodes (< k) in their original order.',
    example: 'head = [1,2,3,4,5], k = 2 -> [2,1,4,3,5]',
    framings: [
      'Direct: "Probe k steps ahead; if k nodes exist, reverse the slice and stitch boundaries."',
      'Edge case: "Do not reverse the final partial chunk."',
    ],
  },
  'dsa-543-diameter-of-binary-tree': {
    statement:
      'Return the length (number of edges) of the longest path between any two nodes in a binary tree (may or may not pass through root).',
    example: '[1,2,3,4,5] -> 3 (path [4,2,1,3])',
    framings: [
      'Direct: "At every node, best path through it = leftHeight + rightHeight; return max height upward."',
      'Trap: "Diameter counts edges, not nodes."',
    ],
  },
  'dsa-110-balanced-binary-tree': {
    statement:
      'Determine if a binary tree is height-balanced (for every node, the heights of left and right subtrees differ by at most 1).',
    example: '[3,9,20,null,null,15,7] -> true',
    framings: [
      'Direct: "Bottom-up post-order DFS returning -1 sentinel immediately on imbalance in O(n)."',
      'Complexity trap: "Top-down height calls at each node degrade to O(n^2) on skewed trees."',
    ],
  },
  'dsa-100-same-tree': {
    statement:
      'Given the roots of two binary trees p and q, return true if they are structurally identical and have identical node values.',
    example: 'p = [1,2,3], q = [1,2,3] -> true',
    framings: [
      'Direct: "Recursive structural + value check: both null -> true, one null or val mismatch -> false."',
      'Building block: "Direct helper for Subtree of Another Tree."',
    ],
  },
  'dsa-572-subtree-of-another-tree': {
    statement:
      'Given roots root and subRoot, return true if there is a subtree of root with the exact same structure and node values as subRoot.',
    example: 'root = [3,4,5,1,2], subRoot = [4,1,2] -> true',
    framings: [
      'Direct: "At each node in root, check isSameTree(node, subRoot) — or serialize + KMP in O(n+m)."',
      'Pitfall: "Tree nodes may have extra descendants below subRoot unless checked recursively."',
    ],
  },
  'dsa-102-binary-tree-level-order-traversal': {
    statement:
      'Given the root of a binary tree, return the level order traversal of its nodes’ values (from left to right, level by level).',
    example: '[3,9,20,null,null,15,7] -> [[3],[9,20],[15,7]]',
    framings: [
      'Direct: "BFS with a deque snapshotting len(q) at the start of each level."',
      'Variants: "Zigzag level order or bottom-up level order."',
    ],
  },
  'dsa-199-binary-tree-right-side-view': {
    statement:
      'Imagine standing on the right side of a binary tree; return the values of the nodes you can see ordered from top to bottom.',
    example: '[1,2,3,null,5,null,4] -> [1, 3, 4]',
    framings: [
      'Direct: "Last node popped at each BFS level (or right-first DFS recording first node at each depth)."',
      'Trap: "A deeper left subtree can peek out below a shorter right subtree."',
    ],
  },
  'dsa-1448-count-good-nodes-in-binary-tree': {
    statement:
      'A node X in a binary tree is "good" if on the path from root to X there are no nodes with a value greater than X. Count all good nodes.',
    example: '[3,1,4,3,null,1,5] -> 4',
    framings: [
      'Direct: "Pre-order DFS passing max_so_far down from parent to children."',
      'Pattern cue: "Top-down state propagation along root-to-node paths."',
    ],
  },
  'dsa-98-validate-binary-search-tree': {
    statement:
      'Determine if a binary tree is a valid Binary Search Tree (left subtree strictly < node < right subtree strictly, recursively for all descendants).',
    example: '[5,1,4,null,null,3,6] -> false (3 is in right subtree of 5)',
    framings: [
      'Direct: "Pass (low, high) open interval bounds down DFS — or verify inorder traversal is strictly increasing."',
      'Classic trap: "Checking only node.left.val < node.val < node.right.val misses deeper violations."',
    ],
  },
  'dsa-230-kth-smallest-element-in-a-bst': {
    statement:
      'Given the root of a BST and an integer k, return the kth smallest (1-indexed) value in the tree.',
    example: 'root = [3,1,4,null,2], k = 1 -> 1',
    framings: [
      'Direct: "Iterative inorder traversal stopping immediately on the kth visited node."',
      'Follow-up: "If the BST is modified often, store subtree sizes at each node for O(h) lookup."',
    ],
  },
  'dsa-105-construct-binary-tree-from-preorder-and-inorder-traversal': {
    statement:
      'Given two integer arrays preorder and inorder of a binary tree with unique values, construct and return the binary tree.',
    example: 'preorder = [3,9,20,15,7], inorder = [9,3,15,20,7] -> tree',
    framings: [
      'Direct: "First preorder element is root; locate it in inorder (via O(1) index map) to split left/right sizes."',
      'Optimization: "Pass index bounds instead of slicing arrays to stay O(n)."',
    ],
  },
  'dsa-124-binary-tree-maximum-path-sum': {
    statement:
      'Find the maximum sum of any non-empty path in a binary tree (a path connects any two nodes along parent-child edges without revisiting nodes).',
    example: '[-10,9,20,null,null,15,7] -> 42 (15 + 20 + 7)',
    framings: [
      'Direct: "Post-order DFS: clamp negative child gains to 0, update global max with left+node+right, return single-branch max upward."',
      'Key distinction: "A split path (arch) updates the global answer, while recursion can only extend one branch upward."',
    ],
  },
  'dsa-297-serialize-and-deserialize-binary-tree': {
    statement:
      'Design an algorithm to serialize a binary tree to a string and deserialize that string back to the identical tree structure.',
    example: '[1,2,3,null,null,4,5] <-> "1,2,#,#,3,4,#,#,5,#,#"',
    framings: [
      'Direct: "Pre-order DFS or BFS emitting null markers (#) so structure is unambiguous."',
      'Real-world: "Snapshotting ASTs or decision trees to disk/network."',
    ],
  },
  'dsa-703-kth-largest-element-in-a-stream': {
    statement:
      'Design a class KthLargest(k, nums) with add(val) that appends val to a stream and returns the kth largest element seen so far.',
    example: 'k = 3, nums = [4,5,8,2]: add(3)->4, add(5)->5, add(10)->5',
    framings: [
      'Direct: "Maintain a min-heap capped at size k; heap[0] is always the kth largest."',
      'Why min-heap?: "Evicting anything smaller than the top-k keeps add() O(log k)."',
    ],
  },
  'dsa-1046-last-stone-weight': {
    statement:
      'Each turn smash the two heaviest stones (x <= y): if x == y both break, else y - x remains. Return the weight of the last remaining stone (or 0).',
    example: 'stones = [2,7,4,1,8,1] -> 1',
    framings: [
      'Direct: "Simulate with a max-heap (negated values in Python heapq)."',
      'Complexity: "O(n log n) total since each smash removes 1 or 2 stones."',
    ],
  },
  'dsa-973-k-closest-points-to-origin': {
    statement:
      'Given an array of points [x, y] and integer k, return the k closest points to the origin (0, 0) in any order.',
    example: 'points = [[1,3],[-2,2]], k = 1 -> [[-2,2]]',
    framings: [
      'Direct: "Compare squared distance x^2 + y^2 (no sqrt needed) using a size-k max-heap or Quickselect."',
      'Complexity: "O(n log k) with heap, O(n) average with Quickselect."',
    ],
  },
  'dsa-621-task-scheduler': {
    statement:
      'Given tasks (letters A-Z) and cooldown interval n between identical tasks, return the minimum CPU intervals needed to finish all tasks (idle allowed).',
    example: 'tasks = ["A","A","A","B","B","B"], n = 2 -> 8',
    framings: [
      'Direct: "Schedule highest-frequency ready tasks first (max-heap + cooldown queue) or closed-form math."',
      'Formula cue: "max(len(tasks), (maxFreq - 1) * (n + 1) + countOfMaxFreq)."',
    ],
  },
  'dsa-355-design-twitter': {
    statement:
      'Design a simplified Twitter with postTweet, getNewsFeed (10 most recent tweets from user + followees), follow, and unfollow.',
    example: 'postTweet(1, 5), follow(1, 2), getNewsFeed(1) -> top 10 by timestamp',
    framings: [
      'Direct: "Merge k sorted per-user tweet lists via min/max-heap (exactly Merge K Sorted Lists)."',
      'Architecture cue: "Store global monotonic sequence counter on every tweet."',
    ],
  },
  'dsa-295-find-median-from-data-stream': {
    statement:
      'Design MedianFinder with addNum(num) and findMedian() over a continuous data stream.',
    example: 'addNum(1), addNum(2), findMedian()->1.5, addNum(3), findMedian()->2',
    framings: [
      'Direct: "Two balanced heaps: max-heap for lower half, min-heap for upper half."',
      'Invariant: "Size difference <= 1, and every element in low <= every element in high."',
    ],
  },
  'dsa-78-subsets': {
    statement:
      'Given an integer array nums of unique elements, return all possible subsets (the power set) in any order without duplicates.',
    example: 'nums = [1, 2, 3] -> [[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]',
    framings: [
      'Direct: "Backtrack over include/exclude or start-index choices."',
      'Complexity: "O(n * 2^n) because copying each of the 2^n subsets takes O(n)."',
    ],
  },
  'dsa-39-combination-sum': {
    statement:
      'Given distinct candidate integers and target, return all unique combinations summing to target (same number may be chosen unlimited times).',
    example: 'candidates = [2,3,6,7], target = 7 -> [[2,2,3],[7]]',
    framings: [
      'Direct: "Backtrack allowing reuse of index i (dfs(i, rem - c)) and advancing i + 1 when skipping."',
      'Pruning: "Sort candidates and break early when candidate > remaining."',
    ],
  },
  'dsa-40-combination-sum-ii': {
    statement:
      'Given candidates (may contain duplicates) and target, return all unique combinations summing to target where each element is used at most once.',
    example: 'candidates = [10,1,2,7,6,1,5], target = 8 -> [[1,1,6],[1,2,5],[1,7],[2,6]]',
    framings: [
      'Direct: "Sort candidates and skip duplicate values at the same recursion depth (if i > start and c[i] == c[i-1]: continue)."',
      'Key rule: "Deduplicate siblings, not vertical descendants."',
    ],
  },
  'dsa-46-permutations': {
    statement:
      'Given an array nums of distinct integers, return all possible permutations in any order.',
    example: 'nums = [1,2,3] -> 6 permutations',
    framings: [
      'Direct: "Backtrack with a used[] boolean array (or swap in-place)."',
      'Contrast: "Combinations advance start; permutations pick any unused index."',
    ],
  },
  'dsa-90-subsets-ii': {
    statement:
      'Given an integer array nums that may contain duplicates, return all possible unique subsets.',
    example: 'nums = [1,2,2] -> [[],[1],[1,2],[1,2,2],[2],[2,2]]',
    framings: [
      'Direct: "Sort nums and skip nums[i] == nums[i - 1] when i > start."',
      'Same deduplication pattern as Combination Sum II.',
    ],
  },
  'dsa-79-word-search': {
    statement:
      'Given an m x n character grid and a string word, return true if word can be formed by sequentially adjacent (4-dir) cells without reusing a cell.',
    example: 'board with "ABCCED" path -> true',
    framings: [
      'Direct: "Grid DFS with temporary in-place visited marker restored on backtrack."',
      'Pruning: "Check character counts before starting DFS; reverse word if end char is rarer."',
    ],
  },
  'dsa-131-palindrome-partitioning': {
    statement:
      'Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitionings.',
    example: 's = "aab" -> [["a","a","b"],["aa","b"]]',
    framings: [
      'Direct: "At index start, try every end where s[start..end] is a palindrome and recurse."',
      'Optimization: "Precompute is_pal[i][j] DP table in O(n^2)."',
    ],
  },
  'dsa-17-letter-combinations-of-a-phone-number': {
    statement:
      'Given a string containing digits 2-9, return all possible letter combinations that the phone keypad number could represent.',
    example: 'digits = "23" -> ["ad","ae","af","bd","be","bf","cd","ce","cf"]',
    framings: [
      'Direct: "Cartesian-product backtracking across digit-to-letters mapping."',
      'Edge case: "Empty input "" returns [] (not [""])."',
    ],
  },
  'dsa-51-n-queens': {
    statement:
      'Place n queens on an n x n chessboard so no two queens attack each other (same row, column, or diagonal). Return all distinct board solutions.',
    example: 'n = 4 -> 2 valid boards',
    framings: [
      'Direct: "Place one queen per row, tracking used cols, (r - c) diagonals, and (r + c) anti-diagonals in O(1) sets."',
      'Invariant: "r - c is constant on main diagonals; r + c is constant on anti-diagonals."',
    ],
  },
  'dsa-211-design-add-and-search-words-data-structure': {
    statement:
      'Design WordDictionary with addWord(word) and search(word) where "." in search matches any single letter.',
    example: 'addWord("bad"), search(".ad")->true, search("b..")->true',
    framings: [
      'Direct: "Trie + DFS branching over all children whenever encountering a "." wildcard."',
      'Contrast: "Standard Trie walk has no branching; wildcard forces recursive exploration."',
    ],
  },
  'dsa-212-word-search-ii': {
    statement:
      'Given an m x n character board and a list of words, return all words from the list that exist on the board.',
    example: 'board + ["oath","pea","eat","rain"] -> ["eat","oath"]',
    framings: [
      'Direct: "Build a Trie of all words, run one DFS from each cell, and prune Trie branches once matched."',
      'Why Trie beats per-word DFS: "Shared prefixes are explored once instead of once per word."',
    ],
  },
  'dsa-695-max-area-of-island': {
    statement:
      'Given an m x n binary matrix grid (1 = land, 0 = water), return the maximum area (number of 1s) of any connected island.',
    example: 'largest 4-connected cluster of 6 cells -> 6',
    framings: [
      'Direct: "DFS/BFS flood-fill returning 1 + sum(neighbor areas) and tracking global max."',
      'Same family as Number of Islands.',
    ],
  },
  'dsa-133-clone-graph': {
    statement:
      'Given a reference to a node in a connected undirected graph, return a deep copy (clone) of the entire graph.',
    example: 'adjList = [[2,4],[1,3],[2,4],[1,3]] -> cloned graph',
    framings: [
      'Direct: "DFS/BFS with a visited map oldNode -> clonedNode to handle cycles cleanly."',
      'Trap: "Populate map[node] = clone BEFORE recursing neighbors to prevent infinite recursion."',
    ],
  },
  'dsa-286-walls-and-gates': {
    statement:
      'Given an m x n grid with -1 (wall), 0 (gate), and INF (empty room), fill each empty room with the distance to its nearest gate.',
    example: 'Multi-source BFS starting from all 0s simultaneously',
    framings: [
      'Direct: "Multi-source BFS seeded with every gate at distance 0."',
      'Why multi-source wins: "O(m * n) once instead of O(k * m * n) from each gate/room."',
    ],
  },
  'dsa-994-rotting-oranges': {
    statement:
      'In a grid of 0 (empty), 1 (fresh), and 2 (rotten), every minute rotten oranges rot 4-adjacent fresh ones. Return minimum minutes until none are fresh, or -1.',
    example: '[[2,1,1],[1,1,0],[0,1,1]] -> 4',
    framings: [
      'Direct: "Multi-source level-order BFS from all initial rotten oranges while counting remaining fresh."',
      'Edge case: "0 fresh oranges at t=0 returns 0 immediately."',
    ],
  },
  'dsa-417-pacific-atlantic-water-flow': {
    statement:
      'Given an m x n height matrix where rain flows to neighbor cells with height <= current, return all cells that can reach both Pacific (top/left) and Atlantic (bottom/right) oceans.',
    example: 'Reverse BFS/DFS uphill from both ocean borders and intersect reachable sets',
    framings: [
      'Direct: "Invert flow direction: walk uphill (next >= cur) from Pacific borders and Atlantic borders, then intersect."',
      'Key insight: "Reverse traversal turns O((mn)^2) into O(mn)."',
    ],
  },
  'dsa-130-surrounded-regions': {
    statement:
      'Given an m x n board of "X" and "O", capture all regions of "O" completely surrounded by "X" by flipping them to "X" (border-connected "O"s survive).',
    example: 'DFS/BFS from border "O"s -> mark safe -> flip remaining "O"s to "X"',
    framings: [
      'Direct: "Mark every "O" reachable from the outer border as safe, then flip the rest."',
      'Inverse thinking: "Find what escapes instead of checking enclosure."',
    ],
  },
  'dsa-210-course-schedule-ii': {
    statement:
      'Given numCourses and prerequisites [a, b] (take b before a), return a valid course order to finish all courses, or [] if impossible.',
    example: 'numCourses = 4, prereqs = [[1,0],[2,0],[3,1],[3,2]] -> [0,1,2,3]',
    framings: [
      'Direct: "Topological sort (Kahn’s BFS with indegrees or post-order DFS) returning [] on cycle."',
      'System framing: "Dependency resolver / build DAG order."',
    ],
  },
  'dsa-261-graph-valid-tree': {
    statement:
      'Given n nodes and undirected edges, return true if these edges form a valid tree.',
    example: 'n = 5, edges = [[0,1],[0,2],[0,3],[1,4]] -> true',
    framings: [
      'Direct: "A graph is a tree iff len(edges) == n - 1 AND it is fully connected (1 component / acyclic)."',
      'Implementation: "Union-Find or DFS cycle + visited count check."',
    ],
  },
  'dsa-323-number-of-connected-components-in-an-undirected-graph': {
    statement:
      'Given n nodes labeled 0..n-1 and a list of undirected edges, return the number of connected components in the graph.',
    example: 'n = 5, edges = [[0,1],[1,2],[3,4]] -> 2',
    framings: [
      'Direct: "Start with count = n; each successful Union-Find merge decrements count by 1."',
      'Alternative: "Count DFS/BFS launches across unvisited nodes."',
    ],
  },
  'dsa-684-redundant-connection': {
    statement:
      'Given a tree with one extra edge added (n nodes, n edges), return the edge that can be removed so the result is a tree (if multiple, return the last in input).',
    example: 'edges = [[1,2],[1,3],[2,3]] -> [2, 3]',
    framings: [
      'Direct: "Process edges in order with Union-Find; the first edge whose endpoints already share a root closes the cycle."',
      'Why Union-Find shines: "Returns the exact last edge closing the loop in O(n α(n))."',
    ],
  },
  'dsa-127-word-ladder': {
    statement:
      'Given beginWord, endWord, and wordList, return the length of the shortest transformation sequence changing one letter at a time using words in wordList.',
    example: 'begin="hit", end="cog", list=["hot","dot","dog","lot","log","cog"] -> 5',
    framings: [
      'Direct: "Unweighted shortest path via BFS over wildcard pattern buckets (e.g., h*t)."',
      'Optimization: "Bidirectional BFS cuts search space dramatically."',
    ],
  },
  'dsa-332-reconstruct-itinerary': {
    statement:
      'Given airline tickets [from, to], reconstruct the lexicographically smallest itinerary starting from "JFK" using every ticket exactly once.',
    example: '[["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]] -> ["JFK","MUC","LHR","SFO","SJC"]',
    framings: [
      'Direct: "Hierholzer’s algorithm for Eulerian path: sort destinations, DFS greedily, append on post-order, reverse."',
      'Trap: "Greedy backtracking without Hierholzer can TLE on dead-end loops."',
    ],
  },
  'dsa-1584-min-cost-to-connect-all-points': {
    statement:
      'Given 2D points [x, y], connect all points with minimum total Manhattan distance (|x1-x2| + |y1-y2|).',
    example: 'points = [[0,0],[2,2],[3,10],[5,2],[7,0]] -> 20',
    framings: [
      'Direct: "Minimum Spanning Tree (Prim’s O(n^2) dense version or Kruskal’s)."',
      'Dense graph tip: "Since E = n^2, Prim’s with a dist[] array runs in O(n^2) and O(n) space."',
    ],
  },
  'dsa-743-network-delay-time': {
    statement:
      'Given directed weighted edges (u, v, w), n nodes, and source k, return the minimum time for all n nodes to receive a signal (or -1 if unreachable).',
    example: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2 -> 2',
    framings: [
      'Direct: "Dijkstra’s single-source shortest path; answer is max(dist[1..n])."',
      'Check: "If any node stays unreachable, return -1."',
    ],
  },
  'dsa-778-swim-in-rising-water': {
    statement:
      'In an n x n elevation grid, water rises to depth t at time t. Find the minimum time t to swim from (0, 0) to (n-1, n-1).',
    example: 'grid = [[0,2],[1,3]] -> 3',
    framings: [
      'Direct: "Minimax path via Dijkstra (priority = max elevation along path) or binary search + BFS."',
      'Equivalence: "Bottleneck shortest path on a grid."',
    ],
  },
  'dsa-269-alien-dictionary': {
    statement:
      'Given a list of words sorted lexicographically in an alien language, derive a valid character ordering (or "" if the ordering is invalid/cyclic).',
    example: '["wrt","wrf","er","ett","rftt"] -> "wertf"',
    framings: [
      'Direct: "Extract first differing character edges between adjacent words, then topological sort."',
      'Edge trap: "If word1 is longer than word2 and starts with word2 (["abc","ab"]), return ""."',
    ],
  },
  'dsa-787-cheapest-flights-within-k-stops': {
    statement:
      'Find the cheapest flight price from src to dst with at most k stops (k + 1 edges), or -1 if no such route exists.',
    example: 'n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], k = 1 -> 700',
    framings: [
      'Direct: "Bellman-Ford relaxed for exactly k + 1 rounds (using a copy of dist[] per round)."',
      'Trap: "Standard Dijkstra fails because a higher-cost path with fewer stops may be needed later."',
    ],
  },
  'dsa-746-min-cost-climbing-stairs': {
    statement:
      'Given cost[i] to step off stair i (moving 1 or 2 steps), starting at index 0 or 1, return the minimum cost to reach past the top (index n).',
    example: 'cost = [10, 15, 20] -> 15',
    framings: [
      'Direct: "dp[i] = cost[i] + min(dp[i-1], dp[i-2]), computed in O(1) space."',
      'Variant of Climbing Stairs with per-step cost.',
    ],
  },
  'dsa-213-house-robber-ii': {
    statement:
      'Same as House Robber, except houses are arranged in a circle so the first and last houses are adjacent.',
    example: 'nums = [2, 3, 2] -> 3  |  nums = [1, 2, 3, 1] -> 4',
    framings: [
      'Direct: "Take max(robLinear(nums[:-1]), robLinear(nums[1:])) (plus single-house edge case)."',
      'Decomposition: "Breaking the circle reduces it to two House Robber I runs."',
    ],
  },
  'dsa-5-longest-palindromic-substring': {
    statement:
      'Given a string s, return the longest palindromic substring in s.',
    example: 's = "babad" -> "bab" (or "aba")',
    framings: [
      'Direct: "Expand around each of the 2n - 1 centers (odd and even lengths) in O(n^2) time, O(1) space."',
      'Note: "Avoids O(n^2) DP table memory."',
    ],
  },
  'dsa-647-palindromic-substrings': {
    statement:
      'Given a string s, return the total number of palindromic substrings in it.',
    example: 's = "aaa" -> 6 ("a","a","a","aa","aa","aaa")',
    framings: [
      'Direct: "Expand around every odd and even center, incrementing count on each match."',
      'Same center-expansion pattern as Longest Palindromic Substring.',
    ],
  },
  'dsa-91-decode-ways': {
    statement:
      'A message A-Z is encoded as 1-26. Given a digit string s, return the number of ways to decode it.',
    example: 's = "226" -> 3 ("BZ", "VF", "BBF")',
    framings: [
      'Direct: "1D DP: add dp[i-1] if s[i] != "0", and dp[i-2] if 10 <= int(s[i-1:i+1]) <= 26."',
      'Edge case: "Leading zero or unpairable "0" yields 0 ways."',
    ],
  },
  'dsa-152-maximum-product-subarray': {
    statement:
      'Given an integer array nums (positives, negatives, zeros), find the contiguous subarray with the largest product.',
    example: 'nums = [2,3,-2,4] -> 6 ([2,3])',
    framings: [
      'Direct: "Track BOTH running curMax and curMin at each step because a negative flips min into max."',
      'Zero handling: "Resetting or taking max/min with x handles zeros naturally."',
    ],
  },
  'dsa-139-word-break': {
    statement:
      'Given a string s and dictionary wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.',
    example: 's = "leetcode", wordDict = ["leet","code"] -> true',
    framings: [
      'Direct: "dp[i] = True if any word matches ending at i and dp[i - len(word)] is True."',
      'Disguised: "Tokenizer / dictionary segmentation."',
    ],
  },
  'dsa-300-longest-increasing-subsequence': {
    statement:
      'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
    example: 'nums = [10,9,2,5,3,7,101,18] -> 4 ([2,3,7,101])',
    framings: [
      'Direct: "O(n^2) DP, or O(n log n) patience sorting (tails[] + bisect_left)."',
      'Key note: "tails[k] stores the smallest possible ending value of an increasing subsequence of length k+1."',
    ],
  },
  'dsa-416-partition-equal-subset-sum': {
    statement:
      'Given a positive integer array nums, return true if you can partition the array into two subsets with equal sum.',
    example: 'nums = [1,5,11,5] -> true ([1,5,5] and [11])',
    framings: [
      'Direct: "0/1 Knapsack subset-sum check for target = sum(nums) // 2 (if sum is even)."',
      'Bitset trick: "dp |= dp << num solves it cleanly in Python big-int."',
    ],
  },
  'dsa-62-unique-paths': {
    statement:
      'A robot starts at top-left of an m x n grid and can only move right or down. How many unique paths reach bottom-right?',
    example: 'm = 3, n = 7 -> 28',
    framings: [
      'Direct: "2D DP dp[r][c] = dp[r-1][c] + dp[r][c-1] (compressed to 1D O(n) space, or C(m+n-2, m-1))."',
      'Combinatorics note: "Must take m-1 downs and n-1 rights in any order."',
    ],
  },
  'dsa-1143-longest-common-subsequence': {
    statement:
      'Given two strings text1 and text2, return the length of their longest common subsequence.',
    example: 'text1 = "abcde", text2 = "ace" -> 3 ("ace")',
    framings: [
      'Direct: "2D DP: match -> 1 + dp[i+1][j+1]; mismatch -> max(dp[i+1][j], dp[i][j+1])."',
      'Foundation for Edit Distance and diff tools.',
    ],
  },
  'dsa-309-best-time-to-buy-and-sell-stock-with-cooldown': {
    statement:
      'Maximize stock profit with unlimited transactions, except after selling you must wait 1 cooldown day before buying again.',
    example: 'prices = [1,2,3,0,2] -> 3 (buy 1, sell 3, cooldown, buy 0, sell 2)',
    framings: [
      'Direct: "State-machine DP with 3 states per day: hold, sold (cooldown), rest."',
      'Transitions: "hold = max(hold, rest - p), sold = hold + p, rest = max(rest, sold)."',
    ],
  },
  'dsa-518-coin-change-ii': {
    statement:
      'Given coin denominations and amount, return the number of combinations that make up that amount (unlimited coin supply).',
    example: 'amount = 5, coins = [1, 2, 5] -> 4',
    framings: [
      'Direct: "Unbounded knapsack counting combinations: outer loop over coins, inner loop over amount ascending."',
      'Crucial order trap: "Looping amount outside coins counts permutations instead of combinations."',
    ],
  },
  'dsa-494-target-sum': {
    statement:
      'Given nums and target, assign + or - before each integer and count how many expressions evaluate to target.',
    example: 'nums = [1,1,1,1,1], target = 3 -> 5',
    framings: [
      'Direct: "Transform P - N = target and P + N = total -> subset sum for P = (total + target) // 2."',
      'Alternative: "Memoized DFS(i, cur_sum)."',
    ],
  },
  'dsa-97-interleaving-string': {
    statement:
      'Given strings s1, s2, and s3, return true if s3 is formed by an interleaving of s1 and s2 preserving their relative orders.',
    example: 's1="aabcc", s2="dbbca", s3="aadbbcbcac" -> true',
    framings: [
      'Direct: "2D DP dp[i][j]: can s1[:i] and s2[:j] form s3[:i+j]?"',
      'Early guard: "len(s1) + len(s2) must equal len(s3)."',
    ],
  },
  'dsa-329-longest-increasing-path-in-a-matrix': {
    statement:
      'Given an m x n integer matrix, return the length of the longest strictly increasing 4-directional path.',
    example: '[[9,9,4],[6,6,8],[2,1,1]] -> 4 ([1,2,6,9])',
    framings: [
      'Direct: "Memoized DFS from each cell (strictly increasing guarantees no cycles, so no visited set needed)."',
      'Complexity: "Each cell is computed once -> O(m * n)."',
    ],
  },
  'dsa-115-distinct-subsequences': {
    statement:
      'Given strings s and t, return the number of distinct subsequences of s that equal t.',
    example: 's = "rabbbit", t = "rabbit" -> 3',
    framings: [
      'Direct: "2D DP: skip s[i] always; if s[i] == t[j], also add match dp[i+1][j+1]."',
      'Space optimization: "Compress to 1D iterating j backwards."',
    ],
  },
  'dsa-72-edit-distance': {
    statement:
      'Given strings word1 and word2, return the minimum number of operations (insert, delete, replace a char) to convert word1 to word2.',
    example: 'word1 = "horse", word2 = "ros" -> 3',
    framings: [
      'Direct: "2D Levenshtein DP over prefixes (i, j)."',
      'Real-world: "Fuzzy spellcheck, DNA alignment, diff scoring."',
    ],
  },
  'dsa-312-burst-balloons': {
    statement:
      'Given balloon values nums (padded with 1 at both ends), bursting balloon i earns nums[i-1]*nums[i]*nums[i+1]. Return max coins.',
    example: 'nums = [3,1,5,8] -> 167',
    framings: [
      'Direct: "Interval DP choosing which balloon k is burst LAST in range (l, r) so subproblems stay independent."',
      'Key shift: "Thinking first-burst couples neighbors; thinking last-burst decouples left and right."',
    ],
  },
  'dsa-10-regular-expression-matching': {
    statement:
      'Implement regex matching for s and pattern p supporting "." (any single char) and "*" (zero or more of preceding element) matching the entire string.',
    example: 's = "aab", p = "c*a*b" -> true',
    framings: [
      'Direct: "2D DP / memoized (i, j): when p[j+1] == "*", branch 0 occurrences (j+2) or 1+ if s[i] matches p[j]."',
      'Edge case: "Empty s can still match patterns like a*b*."',
    ],
  },
  'dsa-55-jump-game': {
    statement:
      'Given nums where nums[i] is your max jump length from index i, return true if you can reach the last index from index 0.',
    example: 'nums = [2,3,1,1,4] -> true  |  [3,2,1,0,4] -> false',
    framings: [
      'Direct: "Greedy farthest-reach tracking: if i > reach return False; reach = max(reach, i + nums[i])."',
      'Complexity: "O(n) time, O(1) space (beats O(n^2) DP)."',
    ],
  },
  'dsa-45-jump-game-ii': {
    statement:
      'Guaranteed you can reach the last index, return the minimum number of jumps to reach index n - 1.',
    example: 'nums = [2,3,1,1,4] -> 2 (0 -> 1 -> 4)',
    framings: [
      'Direct: "Implicit 1D BFS: track current jump window [l..r] and expand farthest reach for next jump."',
      'Complexity: "O(n) time, O(1) space."',
    ],
  },
  'dsa-134-gas-station': {
    statement:
      'Given gas[i] and cost[i] around a circular route of n stations, return the unique starting index to complete the circuit clockwise, or -1.',
    example: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2] -> 3',
    framings: [
      'Direct: "If sum(gas) < sum(cost) return -1; otherwise reset start = i + 1 whenever running tank drops < 0."',
      'Why reset works: "No station between old start and i can reach i + 1 either."',
    ],
  },
  'dsa-1296-divide-array-in-sets-of-k-consecutive-numbers': {
    statement:
      'Given an array of integers hand and groupSize, return true if the cards can be rearranged into groups of size groupSize each with consecutive numbers.',
    example: 'hand = [1,2,3,6,2,3,4,7,8], groupSize = 3 -> true',
    framings: [
      'Direct: "Count frequencies, sort keys/min-heap, greedily consume groups starting from smallest available card."',
      'Early guard: "len(hand) % groupSize must be 0."',
    ],
  },
  'dsa-1899-merge-triplets-to-form-target-triplet': {
    statement:
      'You may repeatedly take element-wise max of two triplets. Return true if you can form target = [tx, ty, tz].',
    example: 'triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5] -> true',
    framings: [
      'Direct: "Ignore any triplet exceeding target in any coordinate; check if remaining ones achieve all 3 target coordinates."',
      'Greedy filter: "One linear pass, O(1) space."',
    ],
  },
  'dsa-763-partition-labels': {
    statement:
      'Partition string s into as many parts as possible so each letter appears in at most one part, and return the sizes of these parts.',
    example: 's = "ababcbacadefegdehijhklij" -> [9, 7, 8]',
    framings: [
      'Direct: "Record last index of each char; extend current partition end to max(end, last[s[i]]) and cut when i == end."',
      'Equivalence: "Identical to merging character [first, last] intervals."',
    ],
  },
  'dsa-678-valid-parenthesis-string': {
    statement:
      'Given string s of "(", ")", and "*" (which can act as "(", ")", or ""), return true if s can be valid.',
    example: 's = "(*))" -> true',
    framings: [
      'Direct: "Track [lo, hi] range of possible open "(" counts; clamp lo = max(lo, 0), fail if hi < 0, require lo == 0 at end."',
      'Why O(1) space works: "Valid open counts always form a contiguous integer interval."',
    ],
  },
  'dsa-57-insert-interval': {
    statement:
      'Given sorted non-overlapping intervals and newInterval, insert newInterval and merge any resulting overlaps in O(n) time.',
    example: 'intervals = [[1,3],[6,9]], newInterval = [2,5] -> [[1,5],[6,9]]',
    framings: [
      'Direct: "Three-phase linear sweep: strictly before, merge overlaps, strictly after."',
      'No re-sort needed: "Input is already sorted."',
    ],
  },
  'dsa-435-non-overlapping-intervals': {
    statement:
      'Given intervals, return the minimum number of intervals to remove so the rest do not overlap.',
    example: '[[1,2],[2,3],[3,4],[1,3]] -> 1 (remove [1,3])',
    framings: [
      'Direct: "Sort by end time (or start time keeping earlier end on overlap) and count removals."',
      'Classic greedy proof: "Keeping the interval that ends earliest leaves maximum room for the rest."',
    ],
  },
  'dsa-252-meeting-rooms': {
    statement:
      'Given meeting time intervals [start, end], determine if a single person could attend all meetings without overlap.',
    example: '[[0,30],[5,10],[15,20]] -> false',
    framings: [
      'Direct: "Sort by start time and check if any next.start < prev.end."',
      'Edge case: "Touching endpoints [0, 5] and [5, 10] do not overlap."',
    ],
  },
  'dsa-253-meeting-rooms-ii': {
    statement:
      'Given meeting intervals [start, end], return the minimum number of conference rooms required simultaneously.',
    example: '[[0,30],[5,10],[15,20]] -> 2',
    framings: [
      'Direct: "Min-heap of active end times, or two-pointer sweep over sorted starts and ends."',
      'Disguised: "Peak concurrent jobs / max overlapping intervals."',
    ],
  },
  'dsa-1851-minimum-interval-to-include-each-query': {
    statement:
      'Given intervals [l, r] and queries[], for each query q find the length (r - l + 1) of the smallest interval containing q (or -1).',
    example: 'intervals=[[1,4],[2,4],[3,6],[4,4]], queries=[2,3,4,5] -> [3,3,1,4]',
    framings: [
      'Direct: "Sort intervals by start and queries offline; push newly-covering intervals into a min-heap keyed by length, pop expired ends."',
      'Key pattern: "Offline query sorting + sweep-line min-heap."',
    ],
  },
  'dsa-48-rotate-image': {
    statement:
      'Rotate an n x n 2D matrix by 90 degrees clockwise in-place (without allocating another 2D matrix).',
    example: '[[1,2,3],[4,5,6],[7,8,9]] -> [[7,4,1],[8,5,2],[9,6,3]]',
    framings: [
      'Direct: "Transpose across the main diagonal, then reverse each row."',
      'Alternative: "Four-way cyclic ring swap."',
    ],
  },
  'dsa-54-spiral-matrix': {
    statement:
      'Given an m x n matrix, return all elements in clockwise spiral order.',
    example: '[[1,2,3],[4,5,6],[7,8,9]] -> [1,2,3,6,9,8,7,4,5]',
    framings: [
      'Direct: "Maintain top/bottom/left/right boundaries, peeling one edge at a time."',
      'Edge trap: "Check top <= bottom and left <= right before bottom/left sweeps on non-square matrices."',
    ],
  },
  'dsa-73-set-matrix-zeroes': {
    statement:
      'If an element in an m x n matrix is 0, set its entire row and column to 0 in-place with O(1) extra space.',
    example: '[[1,1,1],[1,0,1],[1,1,1]] -> [[1,0,1],[0,0,0],[1,0,1]]',
    framings: [
      'Direct: "Use row 0 and col 0 as in-place marker flags (plus 1-2 booleans for row0/col0 themselves)."',
      'Pitfall: "Zero interior cells before overwriting the first row/column markers."',
    ],
  },
  'dsa-202-happy-number': {
    statement:
      'Repeatedly replace n by the sum of squares of its digits. Return true if it reaches 1, or false if it loops forever.',
    example: 'n = 19 -> 82 -> 68 -> 100 -> 1 (true)',
    framings: [
      'Direct: "Cycle detection using a seen set or Floyd’s slow/fast pointers in O(1) space."',
      'Link to Floyd’s cycle detection.',
    ],
  },
  'dsa-66-plus-one': {
    statement:
      'A large integer is represented as an array of digits (most significant first). Increment the integer by one and return the resulting digit array.',
    example: '[9, 9] -> [1, 0, 0]',
    framings: [
      'Direct: "Walk right-to-left: if digit < 9 increment and return; else set to 0 and prepend 1 if all were 9s."',
      'Edge case: "All 9s grows array length by 1."',
    ],
  },
  'dsa-50-powx-n': {
    statement:
      'Implement pow(x, n), which calculates x raised to the integer power n (including negative n) in O(log |n|) time.',
    example: 'x = 2.0, n = -2 -> 0.25',
    framings: [
      'Direct: "Binary exponentiation: square base and halve exponent each step."',
      'Edge case: "Negative exponent -> invert x and negate n."',
    ],
  },
  'dsa-43-multiply-strings': {
    statement:
      'Multiply two non-negative integers represented as strings num1 and num2 and return the product as a string without using BigInt conversion.',
    example: 'num1 = "123", num2 = "456" -> "56088"',
    framings: [
      'Direct: "Grade-school multiplication into an array of size len1 + len2 at positions i+j and i+j+1."',
      'Edge case: "Return "0" if either input is "0"."',
    ],
  },
  'dsa-2013-detect-squares': {
    statement:
      'Design a data structure supporting add([x, y]) and count([qx, qy]) returning how many axis-aligned squares with positive area can be formed with [qx, qy] as one corner.',
    example: 'Iterate candidate diagonal points (px, py) with |px - qx| == |py - qy| > 0',
    framings: [
      'Direct: "Fix opposite diagonal corner (px, py) matching |dx| == |dy| > 0 and multiply counts of (qx, py) and (px, qy)."',
      'Complexity: "O(1) add, O(n) count."',
    ],
  },
  'dsa-136-single-number': {
    statement:
      'Every element in nums appears twice except for one. Find that single element in O(n) time and O(1) space.',
    example: 'nums = [4, 1, 2, 1, 2] -> 4',
    framings: [
      'Direct: "XOR all elements together; identical pairs cancel to 0 (a ^ a = 0)."',
      'Follow-up: "What if every element appears three times except one?"',
    ],
  },
  'dsa-191-number-of-1-bits': {
    statement:
      'Return the number of set bits (Hamming weight) in the binary representation of a positive integer n.',
    example: 'n = 11 (1011) -> 3',
    framings: [
      'Direct: "Brian Kernighan’s trick: n &= (n - 1) clears the lowest set bit in each iteration."',
      'Benefit: "Loops only as many times as there are 1 bits."',
    ],
  },
  'dsa-338-counting-bits': {
    statement:
      'Given n, return an array ans of length n + 1 where ans[i] is the number of 1s in the binary representation of i, in O(n) time.',
    example: 'n = 5 -> [0, 1, 1, 2, 1, 2]',
    framings: [
      'Direct: "DP relation: bits[i] = bits[i >> 1] + (i & 1) (or bits[i & (i - 1)] + 1)."',
      'No per-number O(log n) bit counting loop needed.',
    ],
  },
  'dsa-190-reverse-bits': {
    statement:
      'Reverse the bits of a given 32-bit unsigned integer.',
    example: '32-bit bit-by-bit shift: res = (res << 1) | (n & 1); n >>= 1',
    framings: [
      'Direct: "Loop 32 times shifting result left and pulling the lowest bit of n."',
      'Follow-up: "How do you optimize if called millions of times? (Byte lookup table / bit-mask divide-and-conquer)."',
    ],
  },
  'dsa-268-missing-number': {
    statement:
      'Given an array nums containing n distinct numbers in the range [0, n], return the only number missing from the array in O(1) space.',
    example: 'nums = [3, 0, 1] -> 2',
    framings: [
      'Direct: "XOR indices 0..n with all values in nums, or compute n*(n+1)//2 - sum(nums)."',
      'Overflow note: "XOR never overflows fixed-width integers."',
    ],
  },
  'dsa-371-sum-of-two-integers': {
    statement:
      'Calculate the sum of two integers a and b without using the + or - operators.',
    example: 'a = 1, b = 2 -> 3  (sum without carry = a ^ b, carry = (a & b) << 1)',
    framings: [
      'Direct: "Iterate sum = a ^ b, carry = (a & b) << 1 until carry == 0."',
      'Python pitfall: "Mask to 32 bits (& 0xFFFFFFFF) and restore negative sign if >= 0x80000000."',
    ],
  },
  'dsa-7-reverse-integer': {
    statement:
      'Given a signed 32-bit integer x, reverse its digits; return 0 if the reversed integer overflows [-2^31, 2^31 - 1].',
    example: 'x = 123 -> 321  |  x = -123 -> -321  |  overflow -> 0',
    framings: [
      'Direct: "Pop digits with % 10 and // 10 while guarding 32-bit bounds before multiplying by 10."',
      'Python pitfall: "-1 % 10 is 9 in Python, so work on abs(x) and restore sign."',
    ],
  },
}
