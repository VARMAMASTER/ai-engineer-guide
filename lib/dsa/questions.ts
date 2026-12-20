import type { DsaProblem } from '@/lib/content/schema'
import { MORE_CURATED_QUESTIONS } from './questions-part2'
import { STRIVER_CURATED_QUESTIONS } from './questions-striver'

export interface DsaQuestionPrompt {
  /** Clear problem statement so your brain engages before seeing the solution. */
  statement: string
  /** Concrete input -> output example. */
  example?: string
  /** Ways interviewers rephrase or disguise this exact problem. */
  framings: string[]
}

const CURATED_QUESTIONS: Record<string, DsaQuestionPrompt> = {
  'dsa-217-contains-duplicate': {
    statement:
      'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.',
    example: 'nums = [1, 2, 3, 1] -> true  |  nums = [1, 2, 3, 4] -> false',
    framings: [
      'Direct: "Check whether an array or stream of IDs contains any repeat."',
      'Disguised: "Detect if any user submitted two requests with the same idempotency key."',
    ],
  },
  'dsa-242-valid-anagram': {
    statement:
      'Given two strings s and t, return true if t is an anagram of s (uses the exact same characters with the exact same frequencies), and false otherwise.',
    example: 's = "anagram", t = "nagaram" -> true  |  s = "rat", t = "car" -> false',
    framings: [
      'Direct: "Determine whether two strings are permutations of each other."',
      'Follow-up framing: "How would this change for Unicode text or a stream of incoming words?"',
    ],
  },
  'dsa-1-two-sum': {
    statement:
      'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. Assume exactly one valid solution exists and you may not use the same element twice.',
    example: 'nums = [2, 7, 11, 15], target = 9 -> [0, 1]',
    framings: [
      'Direct: "Find two entries whose values sum to target and return their positions."',
      'Disguised: "Given task durations and a sprint budget, pick two tasks that fill the budget."',
      'Sorted variant: "What if the array is already sorted? (Drops space from O(n) to O(1))."',
    ],
  },
  'dsa-49-group-anagrams': {
    statement:
      'Given an array of strings strs, group the anagrams together in any order.',
    example: '["eat","tea","tan","ate","nat","bat"] -> [["eat","tea","ate"],["tan","nat"],["bat"]]',
    framings: [
      'Direct: "Bucket words so that words with identical character counts land together."',
      'Design twist: "How do you pick a canonical hash key without O(k log k) sorting?"',
    ],
  },
  'dsa-347-top-k-frequent-elements': {
    statement:
      'Given an integer array nums and an integer k, return the k most frequent elements in any order.',
    example: 'nums = [1,1,1,2,2,3], k = 2 -> [1, 2]',
    framings: [
      'Direct: "Return the top k most common values better than O(n log n)."',
      'Real-world: "Find the top k most queried prompts / error codes from a log array."',
    ],
  },
  'dsa-238-product-of-array-except-self': {
    statement:
      'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i], without using division and in O(n) time.',
    example: 'nums = [1, 2, 3, 4] -> [24, 12, 8, 6]',
    framings: [
      'Direct: "Compute leave-one-out products without division (zeros break division anyway)."',
      'Constraint cue: "Solve in O(1) extra space excluding the output array."',
    ],
  },
  'dsa-128-longest-consecutive-sequence': {
    statement:
      'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.',
    example: 'nums = [100, 4, 200, 1, 3, 2] -> 4 (sequence [1, 2, 3, 4])',
    framings: [
      'Direct: "Find the longest run x, x+1, x+2... without sorting."',
      'Key insight framing: "Only start counting from numbers where num - 1 is absent."',
    ],
  },
  'dsa-125-valid-palindrome': {
    statement:
      'Given a string s, return true if it is a palindrome after converting all uppercase letters to lowercase and removing all non-alphanumeric characters.',
    example: 's = "A man, a plan, a canal: Panama" -> true',
    framings: [
      'Direct: "Check symmetry ignoring punctuation, spaces, and case in O(1) extra space."',
      'Follow-up: "What if you are allowed to delete at most one character?"',
    ],
  },
  'dsa-15-3sum': {
    statement:
      'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] with distinct indices such that their sum equals 0.',
    example: 'nums = [-1, 0, 1, 2, -1, -4] -> [[-1, -1, 2], [-1, 0, 1]]',
    framings: [
      'Direct: "Find all unique 3-element combinations summing to zero without duplicate triplets."',
      'Pattern cue: "Sort + fix one element + converging two pointers."',
    ],
  },
  'dsa-11-container-with-most-water': {
    statement:
      'Given an integer array height of length n representing vertical lines, find two lines that together with the x-axis form a container holding the most water.',
    example: 'height = [1,8,6,2,5,4,8,3,7] -> 49',
    framings: [
      'Direct: "Maximize (right - left) * min(height[left], height[right])."',
      'Why-it-works framing: "Why is it safe to discard the shorter wall inward?"',
    ],
  },
  'dsa-121-best-time-to-buy-and-sell-stock': {
    statement:
      'Given an array prices where prices[i] is the stock price on day i, maximize your profit by choosing one day to buy and a future day to sell.',
    example: 'prices = [7, 1, 5, 3, 6, 4] -> 5 (buy at 1, sell at 6)',
    framings: [
      'Direct: "Maximum difference prices[j] - prices[i] with j > i."',
      'State framing: "Track running minimum price seen so far and best profit at each step."',
    ],
  },
  'dsa-3-longest-substring-without-repeating-characters': {
    statement:
      'Given a string s, find the length of the longest substring without repeating characters.',
    example: 's = "abcabcbb" -> 3 ("abc")',
    framings: [
      'Direct: "Longest contiguous slice with all distinct characters."',
      'Optimization cue: "Jump left directly past the previous occurrence instead of shrinking one by one."',
    ],
  },
  'dsa-76-minimum-window-substring': {
    statement:
      'Given strings s and t, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.',
    example: 's = "ADOBECODEBANC", t = "ABC" -> "BANC"',
    framings: [
      'Direct: "Shortest substring containing a target multiset of characters."',
      'Invariant cue: "Expand right until all required counts are satisfied, then shrink left."',
    ],
  },
  'dsa-20-valid-parentheses': {
    statement:
      'Given a string s containing only (), [], and {}, determine if every opening bracket is closed by the same type of bracket in the correct order.',
    example: 's = "()[]{}" -> true  |  s = "([)]" -> false',
    framings: [
      'Direct: "Validate balanced nested brackets / delimiters."',
      'Disguised: "Verify nested HTML/JSON tags or matched function call/return scopes."',
    ],
  },
  'dsa-739-daily-temperatures': {
    statement:
      'Given an array of daily temperatures, return an array answer such that answer[i] is how many days you have to wait after day i for a warmer temperature (0 if none).',
    example: 'temperatures = [73,74,75,71,69,72,76,73] -> [1,1,4,2,1,1,0,0]',
    framings: [
      'Direct: "For each index, find the distance to the next strictly greater element."',
      'Pattern cue: "Monotonic decreasing stack storing unresolved indices."',
    ],
  },
  'dsa-704-binary-search': {
    statement:
      'Given a sorted array of distinct integers nums and a target value, return the index if found or -1 otherwise, in O(log n) time.',
    example: 'nums = [-1, 0, 3, 5, 9, 12], target = 9 -> 4',
    framings: [
      'Direct: "Classic O(log n) lookup with strict boundary handling (lo <= hi vs lo < hi)."',
      'Follow-up: "Find the first or last occurrence when duplicates exist."',
    ],
  },
  'dsa-33-search-in-rotated-sorted-array': {
    statement:
      'An ascending sorted array was rotated at an unknown pivot. Search for target in O(log n) time and return its index or -1.',
    example: 'nums = [4,5,6,7,0,1,2], target = 0 -> 4',
    framings: [
      'Direct: "Binary search when one half of [lo..mid..hi] is guaranteed sorted."',
      'Key question: "How do you tell which half is sorted and whether target lies inside it?"',
    ],
  },
  'dsa-875-koko-eating-bananas': {
    statement:
      'Given banana piles and h hours, find the minimum integer eating speed k (bananas/hour) so all piles are finished within h hours (each hour picks one pile).',
    example: 'piles = [3, 6, 7, 11], h = 8 -> 4',
    framings: [
      'Direct: "Find the smallest feasible rate k satisfying a time budget."',
      'Disguised: "Same pattern as minimum ship capacity / split array largest sum (binary search on answer)."',
    ],
  },
  'dsa-206-reverse-linked-list': {
    statement:
      'Given the head of a singly linked list, reverse the list and return the new head.',
    example: '1 -> 2 -> 3 -> 4 -> 5  becomes  5 -> 4 -> 3 -> 2 -> 1',
    framings: [
      'Direct: "Reverse pointers in-place in O(n) time and O(1) space."',
      'Follow-up: "Implement both iterative and recursive versions, or reverse only positions [left, right]."',
    ],
  },
  'dsa-21-merge-two-sorted-lists': {
    statement:
      'Merge two sorted singly linked lists into one sorted list by splicing together their nodes, and return its head.',
    example: '[1,2,4] + [1,3,4] -> [1,1,2,3,4,4]',
    framings: [
      'Direct: "Combine two sorted linked lists in O(n + m) time using a dummy head."',
      'Scale-up: "How does this generalize to merging k sorted lists?"',
    ],
  },
  'dsa-141-linked-list-cycle': {
    statement:
      'Given the head of a linked list, determine if the list has a cycle in O(1) memory.',
    example: '3 -> 2 -> 0 -> -4 (tail connects back to 2) -> true',
    framings: [
      'Direct: "Detect a loop without a hash set."',
      'Follow-up: "Return the exact node where the cycle begins."',
    ],
  },
  'dsa-146-lru-cache': {
    statement:
      'Design a data structure for a Least Recently Used (LRU) cache supporting O(1) get(key) and O(1) put(key, value), evicting the least recently used key when full.',
    example: 'LRUCache(2): put(1,1), put(2,2), get(1)->1, put(3,3) evicts 2',
    framings: [
      'Direct: "Combine O(1) key lookup with O(1) recency reordering and eviction."',
      'Architecture cue: "Why hash map + doubly linked list (and why singly linked fails O(1) delete)?"',
    ],
  },
  'dsa-226-invert-binary-tree': {
    statement:
      'Given the root of a binary tree, invert (mirror) the tree by swapping left and right children at every node, and return its root.',
    example: '[4,2,7,1,3,6,9] -> [4,7,2,9,6,3,1]',
    framings: [
      'Direct: "Mirror a binary tree recursively (DFS) or level by level (BFS)."',
      'Follow-up: "Write the iterative version without recursion stack overflow."',
    ],
  },
  'dsa-104-maximum-depth-of-binary-tree': {
    statement:
      'Given the root of a binary tree, return its maximum depth (number of nodes along the longest path from root down to the farthest leaf).',
    example: '[3,9,20,null,null,15,7] -> 3',
    framings: [
      'Direct: "Compute height of a tree via post-order DFS or BFS level count."',
      'Follow-up: "Minimum depth has a subtle trap on one-child nodes — why?"',
    ],
  },
  'dsa-235-lowest-common-ancestor-of-a-binary-search-tree': {
    statement:
      'Given a binary search tree (BST) and two nodes p and q, find their lowest common ancestor (the deepest node that has both p and q as descendants).',
    example: 'root = [6,2,8,0,4,7,9], p = 2, q = 8 -> 6',
    framings: [
      'Direct: "Use BST ordering to find the split point where p and q diverge."',
      'Contrast: "How does this differ from LCA in an arbitrary binary tree?"',
    ],
  },
  'dsa-200-number-of-islands': {
    statement:
      'Given an m x n 2D grid of "1"s (land) and "0"s (water), count the number of islands (4-directionally connected land regions).',
    example: '3 distinct clusters of "1"s -> 3',
    framings: [
      'Direct: "Count connected components in a 2D grid."',
      'Disguised: "Count isolated clusters/regions in an image mask or server rack grid."',
    ],
  },
  'dsa-207-course-schedule': {
    statement:
      'There are numCourses courses labeled 0..n-1 with prerequisite pairs [a, b] (take b before a). Return true if it is possible to finish all courses.',
    example: 'numCourses = 2, prerequisites = [[1,0],[0,1]] -> false (cycle)',
    framings: [
      'Direct: "Determine if a directed dependency graph is acyclic (DAG)."',
      'Disguised: "Can a build pipeline / task DAG run without a circular dependency?"',
    ],
  },
  'dsa-70-climbing-stairs': {
    statement:
      'You are climbing a staircase of n steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you reach the top?',
    example: 'n = 3 -> 3 ([1,1,1], [1,2], [2,1])',
    framings: [
      'Direct: "Count distinct ways to reach step n (1D DP / Fibonacci recurrence)."',
      'Follow-up: "What if step sizes are any set S or each step has a cost?"',
    ],
  },
  'dsa-198-house-robber': {
    statement:
      'Given an integer array nums representing money in each house along a street, find the maximum amount you can rob without robbing two adjacent houses.',
    example: 'nums = [2, 7, 9, 3, 1] -> 12 (2 + 9 + 1)',
    framings: [
      'Direct: "Maximum sum of a subsequence with no two adjacent elements."',
      'Recurrence framing: "At house i: max(skip = dp[i-1], take = nums[i] + dp[i-2])."',
    ],
  },
  'dsa-322-coin-change': {
    statement:
      'Given coin denominations coins and a total amount, return the fewest number of coins needed to make up that amount, or -1 if impossible.',
    example: 'coins = [1, 2, 5], amount = 11 -> 3 (5 + 5 + 1)',
    framings: [
      'Direct: "Minimum coins to hit exact target with unlimited supply (unbounded knapsack)."',
      'Trap framing: "Why does greedy (always pick largest coin) fail on [1, 3, 4], amount = 6?"',
    ],
  },
  'dsa-53-maximum-subarray': {
    statement:
      'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    example: 'nums = [-2,1,-3,4,-1,2,1,-5,4] -> 6 ([4,-1,2,1])',
    framings: [
      'Direct: "Largest sum of any contiguous slice (Kadane’s algorithm)."',
      'Follow-up: "Return the start/end indices too, or handle a circular array."',
    ],
  },
  'dsa-56-merge-intervals': {
    statement:
      'Given an array of intervals [start, end], merge all overlapping intervals and return the non-overlapping intervals covering the same ranges.',
    example: '[[1,3],[2,6],[8,10],[15,18]] -> [[1,6],[8,10],[15,18]]',
    framings: [
      'Direct: "Sort intervals by start time and coalesce overlapping ranges."',
      'Disguised: "Merge overlapping calendar busy blocks or GPU reservation windows."',
    ],
  },
  'dsa-208-implement-trie-prefix-tree': {
    statement:
      'Implement a Trie (prefix tree) with insert(word), search(word), and startsWith(prefix).',
    example: 'insert("apple") -> search("apple")=true, search("app")=false, startsWith("app")=true',
    framings: [
      'Direct: "Build a character-by-character prefix tree with end-of-word markers."',
      'Real-world: "Autocomplete / command prefix matcher / IP routing table."',
    ],
  },
  'dsa-215-kth-largest-element-in-an-array': {
    statement:
      'Given an integer array nums and an integer k, return the kth largest element in the array without sorting the whole array if possible.',
    example: 'nums = [3,2,1,5,6,4], k = 2 -> 5',
    framings: [
      'Direct: "Find the kth largest element in O(n log k) (min-heap) or O(n) average (Quickselect)."',
      'Streaming twist: "What if numbers arrive as an unbounded stream?"',
    ],
  },
}

const PATTERN_FRAMINGS: Record<string, (p: DsaProblem) => string[]> = {
  'dsap-arrays-hashing': (p) => [
    `Direct: "${p.name}" — reduce an O(n^2) lookup or grouping check to O(n) using a hash map or set.`,
    'Real-world: Deduplicating IDs, counting frequencies, or indexing records by key.',
  ],
  'dsap-two-pointers': (p) => [
    `Direct: "${p.name}" — scan from both ends or maintain slow/fast indices in O(1) extra space.`,
    'Interview cue: Look for sorted input, pairs/triplets, or in-place array compaction.',
  ],
  'dsap-sliding-window': (p) => [
    `Direct: "${p.name}" — maintain a contiguous window [left..right] instead of recomputing from scratch.`,
    'Interview cue: Contiguous subarray/substring + monotonic constraint as window grows.',
  ],
  'dsap-stack': (p) => [
    `Direct: "${p.name}" — track unresolved items or monotonic order with LIFO push/pop.`,
    'Interview cue: Nested structure, expression parsing, or next greater/smaller element.',
  ],
  'dsap-binary-search': (p) => [
    `Direct: "${p.name}" — halve a sorted or monotonic search space in O(log n).`,
    'Disguised framing: Finding the minimum/maximum feasible threshold (binary search on answer).',
  ],
  'dsap-linked-list': (p) => [
    `Direct: "${p.name}" — manipulate next pointers cleanly (often with a dummy head or fast/slow pointers).`,
    'Interview cue: Watch edge cases — empty list, single node, and cycle/null termination.',
  ],
  'dsap-trees': (p) => [
    `Direct: "${p.name}" — decompose into left/right subtree subproblems (DFS) or level order (BFS).`,
    'Interview cue: Decide whether parent passes state down (pre-order) or children return state up (post-order).',
  ],
  'dsap-heap': (p) => [
    `Direct: "${p.name}" — maintain running top-k, min/max, or k-way merge with a priority queue.`,
    'Interview cue: "Kth largest", "top K", "schedule next earliest", or streaming median.',
  ],
  'dsap-backtracking': (p) => [
    `Direct: "${p.name}" — explore choices recursively, undo after returning, and prune invalid branches early.`,
    'Interview cue: Enumerating all subsets, permutations, combinations, or valid board placements.',
  ],
  'dsap-tries': (p) => [
    `Direct: "${p.name}" — store words character-by-character so shared prefixes share nodes.`,
    'Interview cue: Prefix queries, autocomplete, or word dictionary matching.',
  ],
  'dsap-graphs': (p) => [
    `Direct: "${p.name}" — model states/cells as nodes and transitions as edges; traverse with BFS/DFS or topological sort.`,
    'Interview cue: Connected components, shortest unweighted path, or dependency ordering.',
  ],
  'dsap-advanced-graphs': (p) => [
    `Direct: "${p.name}" — weighted shortest paths (Dijkstra/Bellman-Ford), MST, or dynamic connectivity (Union-Find).`,
    'Interview cue: Weighted edges, bounded stops, or incremental edge union.',
  ],
  'dsap-dp-1d': (p) => [
    `Direct: "${p.name}" — define dp[i] as the best/count ending at or using prefix i, built from prior states.`,
    'Interview cue: Optimal substructure + overlapping subproblems over a linear sequence.',
  ],
  'dsap-dp-2d': (p) => [
    `Direct: "${p.name}" — build a 2D state table dp[i][j] over two sequences, a grid, or (index, capacity).`,
    'Interview cue: Grid paths, edit/LCS matching between two strings, or knapsack choices.',
  ],
  'dsap-greedy': (p) => [
    `Direct: "${p.name}" — make the locally optimal choice (or furthest reach) without revisiting past decisions.`,
    'Interview cue: Be ready to explain why the greedy choice never misses the global optimum.',
  ],
  'dsap-intervals': (p) => [
    `Direct: "${p.name}" — sort intervals (usually by start or end) and sweep to merge, insert, or count overlaps.`,
    'Disguised framing: Calendar meetings, CPU task windows, or range coverage.',
  ],
  'dsap-math-geometry': (p) => [
    `Direct: "${p.name}" — exploit index invariants, matrix ring/transpose symmetries, or arithmetic properties.`,
    'Interview cue: In-place matrix operations or overflow/cycle guards.',
  ],
  'dsap-bit-manipulation': (p) => [
    `Direct: "${p.name}" — use XOR cancellation, bitmasks, or n & (n - 1) bit-clearing in O(1) space.`,
    'Interview cue: Missing/unique number, parity, power-of-two, or bit-level encoding.',
  ],
}

/**
 * Returns the question statement, optional example, and interview framings for
 * any DSA problem so learners can think through the problem before reading the solution.
 */
export function questionForProblem(problem: DsaProblem): DsaQuestionPrompt {
  const curated =
    CURATED_QUESTIONS[problem.id] ??
    MORE_CURATED_QUESTIONS[problem.id] ??
    STRIVER_CURATED_QUESTIONS[problem.id]
  if (curated) return curated

  const patternFramings = PATTERN_FRAMINGS[problem.patternId]?.(problem) ?? [
    `Direct: "${problem.name}" (LeetCode #${problem.leetcodeNumber}).`,
  ]
  const followUpFraming = problem.followUps?.[0]
    ? `Follow-up framing: "${problem.followUps[0]}"`
    : undefined

  return {
    statement: problem.signal
      ? `Problem: ${problem.name} (LC ${problem.leetcodeNumber}). Core challenge: ${problem.signal}`
      : `Solve ${problem.name} (LC ${problem.leetcodeNumber}) within the optimal time and space bounds.`,
    framings: followUpFraming ? [...patternFramings, followUpFraming] : patternFramings,
  }
}
