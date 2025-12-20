import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchFeedPosts } from "@/lib/api/feed";
import { queryKeys } from "@/providers/react-query-provider";

export function useFeedQuery(searchQuery = "", limit = 10) {
  return useInfiniteQuery({
    queryKey: queryKeys.feed.list(limit, searchQuery),
    queryFn: ({ pageParam }) =>
      fetchFeedPosts({
        cursor: pageParam,
        limit,
        searchQuery,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
