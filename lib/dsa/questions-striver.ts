import type { DsaQuestionPrompt } from './questions'

export const STRIVER_CURATED_QUESTIONS: Record<string, DsaQuestionPrompt> = {
  'dsa-75-sort-colors': {
    statement:
      'Given an array nums with n objects colored red (0), white (1), or blue (2), sort them in-place so objects of the same color are adjacent in order 0, 1, 2 without using the library sort.',
    example: 'nums = [2, 0, 2, 1, 1, 0] -> [0, 0, 1, 1, 2, 2]',
    framings: [
      'Direct: "Sort an array of 0s, 1s, and 2s in a single pass and O(1) space (Dutch National Flag)."',
      'Disguised: "Partition requests into high, medium, and low priority buckets in-place."',
    ],
  },
  'dsa-31-next-permutation': {
    statement:
      'Rearrange nums into the lexicographically next greater permutation of its numbers. If such arrangement is not possible (already descending), rearrange it as the lowest possible order (ascending), in-place with O(1) extra memory.',
    example: 'nums = [1, 2, 3] -> [1, 3, 2]  |  [3, 2, 1] -> [1, 2, 3]',
    framings: [
      'Direct: "Find the next dictionary-order permutation in-place in O(n) time."',
      'Key insight cue: "Find the rightmost ascent, swap with the smallest larger suffix element, reverse the suffix."',
    ],
  },
  'dsa-118-pascals-triangle': {
    statement:
      'Given an integer numRows, return the first numRows of Pascal’s triangle, where each interior number is the sum of the two numbers directly above it.',
    example: 'numRows = 5 -> [[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]',
    framings: [
      'Direct: "Generate Pascal’s triangle row by row."',
      'Follow-up framing: "Compute row R or cell (R, C) directly in O(R) time using binomial coefficients."',
    ],
  },
  'dsa-560-subarray-sum-equals-k': {
    statement:
      'Given an integer array nums (which may include negative numbers and zeros) and an integer k, return the total number of contiguous subarrays whose sum equals k.',
    example: 'nums = [1, 2, 3], k = 3 -> 2 ([1,2] and [3])',
    framings: [
      'Direct: "Count contiguous subarrays summing to k when negatives rule out sliding window."',
      'Pattern cue: "Store prefix-sum counts in a hash map and look up (running_sum - k)."',
    ],
  },
  'dsa-18-4sum': {
    statement:
      'Given an integer array nums and target, return an array of all unique quadruplets [nums[a], nums[b], nums[c], nums[d]] with distinct indices summing to target.',
    example: 'nums = [1,0,-1,0,-2,2], target = 0 -> [[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]',
    framings: [
      'Direct: "Find all unique 4-element combinations summing to target without duplicates."',
      'Generalization: "How do you write kSum cleanly on top of sorted two pointers?"',
    ],
  },
  'dsa-26-remove-duplicates-from-sorted-array': {
    statement:
      'Given an integer array nums sorted in non-decreasing order, remove duplicates in-place so each unique element appears only once and return the number of unique elements k.',
    example: 'nums = [0,0,1,1,1,2,2,3,3,4] -> k = 5, nums[:5] = [0,1,2,3,4]',
    framings: [
      'Direct: "Compact a sorted array in-place in O(n) time and O(1) space."',
      'Follow-up: "What if each element may appear at most twice?"',
    ],
  },
  'dsa-1004-max-consecutive-ones-iii': {
    statement:
      'Given a binary array nums and integer k, return the maximum number of consecutive 1s in the array if you can flip at most k 0s.',
    example: 'nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2 -> 6',
    framings: [
      'Direct: "Longest contiguous window containing at most k zeros."',
      'Disguised: "Longest streak of successful checks allowing at most k transient failures."',
    ],
  },
  'dsa-496-next-greater-element-i': {
    statement:
      'nums1 is a subset of nums2 (both distinct). For each element in nums1, find the first greater element to its right in nums2 (or -1 if none).',
    example: 'nums1 = [4,1,2], nums2 = [1,3,4,2] -> [-1, 3, -1]',
    framings: [
      'Direct: "Precompute next greater element for every item in nums2 using a monotonic stack."',
      'Follow-up: "How does it change if nums2 is circular?"',
    ],
  },
  'dsa-540-single-element-in-a-sorted-array': {
    statement:
      'You are given a sorted array where every element appears exactly twice except for one element that appears once. Find that single element in O(log n) time and O(1) space.',
    example: 'nums = [1,1,2,3,3,4,4,8,8] -> 2',
    framings: [
      'Direct: "Find the lone element in a sorted paired array in O(log n) time."',
      'Index-parity cue: "Before the single element, pairs start at even indices; after it, they start at odd indices."',
    ],
  },
  'dsa-1011-capacity-to-ship-packages-within-d-days': {
    statement:
      'Conveyor belt packages have weights[i] and must be shipped in order within `days` days. Return the least weight capacity of the ship that finishes within `days` days.',
    example: 'weights = [1,2,3,4,5,6,7,8,9,10], days = 5 -> 15',
    framings: [
      'Direct: "Minimize max daily load when partitioning an array into <= D contiguous segments."',
      'Pattern cue: "Binary search on capacity in [max(weights), sum(weights)]."',
    ],
  },
  'dsa-160-intersection-of-two-linked-lists': {
    statement:
      'Given the heads of two singly linked lists headA and headB, return the node at which the two lists intersect (by reference), or null if they do not intersect.',
    example: 'A: [4,1,8,4,5], B: [5,6,1,8,4,5] -> node 8',
    framings: [
      'Direct: "Find the merge node of two Y-shaped linked lists in O(m + n) time and O(1) space."',
      'Pointer trick: "Switch heads on reaching null so both pointers walk lenA + lenB."',
    ],
  },
  'dsa-234-palindrome-linked-list': {
    statement:
      'Given the head of a singly linked list, return true if it is a palindrome or false otherwise, in O(n) time and O(1) extra space.',
    example: 'head = [1, 2, 2, 1] -> true  |  [1, 2] -> false',
    framings: [
      'Direct: "Check linked list symmetry without copying values into an array."',
      'Technique: "Slow/fast midpoint + in-place reverse of second half + two-pointer compare."',
    ],
  },
  'dsa-103-binary-tree-zigzag-level-order-traversal': {
    statement:
      'Given the root of a binary tree, return the zigzag level order traversal of its nodes’ values (left-to-right, then right-to-left for the next level, alternating).',
    example: '[3,9,20,null,null,15,7] -> [[3],[20,9],[15,7]]',
    framings: [
      'Direct: "BFS level traversal alternating insertion index order on odd depths."',
      'Optimization: "Pre-allocate row[size] and index from the right on odd levels to avoid reversing."',
    ],
  },
  'dsa-236-lowest-common-ancestor-of-a-binary-tree': {
    statement:
      'Given a binary tree (not necessarily a BST) and two nodes p and q in it, find their lowest common ancestor.',
    example: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1 -> 3',
    framings: [
      'Direct: "Find the deepest node that has both p and q in its subtrees."',
      'Contrast: "Unlike BST LCA, you cannot prune a branch by comparing node values."',
    ],
  },
  'dsa-37-sudoku-solver': {
    statement:
      'Write a program to solve a 9x9 Sudoku puzzle by filling the empty "." cells so every row, column, and 3x3 sub-box contains digits 1-9 exactly once.',
    example: 'Partially filled 9x9 board -> completed valid 9x9 board in-place',
    framings: [
      'Direct: "Constraint-pruned backtracking over empty cells with row/col/box availability sets."',
      'Optimization: "Pick the empty cell with fewest valid digits next (MRV heuristic)."',
    ],
  },
  'dsa-785-is-graph-bipartite': {
    statement:
      'Given an undirected graph adjacency list, return true if and only if its vertices can be partitioned into two independent sets A and B such that every edge connects A and B.',
    example: 'graph = [[1,3],[0,2],[1,3],[0,2]] -> true  |  [[1,2,3],[0,2],[0,1,3],[0,2]] -> false',
    framings: [
      'Direct: "2-color every connected component and reject if any edge connects same-colored nodes."',
      'Theory cue: "Equivalent to checking whether the graph has no odd-length cycles."',
    ],
  },
  'dsa-547-number-of-provinces': {
    statement:
      'Given an n x n matrix isConnected where isConnected[i][j] = 1 means cities i and j are directly connected, return the total number of provinces (connected components).',
    example: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]] -> 2',
    framings: [
      'Direct: "Count connected components in an adjacency matrix."',
      'Approaches: "DFS/BFS over unvisited nodes or Union-Find over edges."',
    ],
  },
  'dsa-368-largest-divisible-subset': {
    statement:
      'Given a set of distinct positive integers nums, return the largest subset answer such that for every pair (answer[i], answer[j]), either answer[i] % answer[j] == 0 or answer[j] % answer[i] == 0.',
    example: 'nums = [1, 2, 4, 8] -> [1, 2, 4, 8]  |  [1, 2, 3] -> [1, 2]',
    framings: [
      'Direct: "Sort + LIS-style DP where divisibility replaces <, plus parent pointers to reconstruct."',
      'Why sorting works: "Divisibility is transitive on sorted positive integers."',
    ],
  },
  'dsa-64-minimum-path-sum': {
    statement:
      'Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right (moving only down or right) that minimizes the sum of all numbers along its path.',
    example: 'grid = [[1,3,1],[1,5,1],[4,2,1]] -> 7 (1 -> 3 -> 1 -> 1 -> 1)',
    framings: [
      'Direct: "Minimum-cost path in a DAG grid moving only right or down."',
      'Space optimization: "Compress the 2D DP table into a 1D rolling row of size n."',
    ],
  },
  'dsa-29-divide-two-integers': {
    statement:
      'Given two integers dividend and divisor, divide two integers without using multiplication, division, or mod operator, truncating toward zero (clamped to 32-bit signed range).',
    example: 'dividend = 10, divisor = 3 -> 3  |  dividend = 7, divisor = -3 -> -2',
    framings: [
      'Direct: "Subtract doubled multiples (divisor << k) greedily from largest power of 2 down."',
      'Edge case: "Only -2^31 / -1 overflows 32-bit signed int; clamp to 2^31 - 1."',
    ],
  },
}
