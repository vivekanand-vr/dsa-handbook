#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 355) Design a small Twitter:
//    - postTweet(userId, tweetId)     the user posts a tweet
//    - getNewsFeed(userId)            the 10 most recent tweets posted by the
//                                     user or by anyone they follow, newest first
//    - follow(followerId, followeeId)
//    - unfollow(followerId, followeeId)
//
// Example:
//   postTweet(1, 5)
//   getNewsFeed(1)   ->  [5]
//   follow(1, 2)
//   postTweet(2, 6)
//   getNewsFeed(1)   ->  [6, 5]
//   unfollow(1, 2)
//   getNewsFeed(1)   ->  [5]

/*
    Approach: merge the newest ends of the followed users' tweet lists

    - A counter "time" gives every tweet a timestamp. Each user's tweets are
      appended to their own list, so every list is already sorted by time.
    - The feed is then "merge k sorted lists, stop after 10": keep the newest
      unused tweet of each followed user in a max-heap. Pop the newest one,
      then push the tweet just before it from the same user.
    - Collecting and sorting all the tweets of all followed users would work,
      but reads every tweet ever posted; here at most k + 10 are touched.
    - A user always sees their own tweets. Adding the user to the set of
      sources while building the feed (instead of storing a self-follow)
      means unfollow(1, 1) can not break it, and a set avoids counting the
      user twice.

    Algorithm Steps
    ----------------
    1. postTweet: append (time++, tweetId) to the user's list.
    2. follow / unfollow: insert into / erase from the follower's set.
    3. getNewsFeed: for the user and each followee with tweets, push
       (time, user, index of the last tweet).
    4. Up to 10 times: pop the newest, add its id to the feed, and push the
       previous tweet of that user if there is one.

    Time Complexity: O(1) average for postTweet, follow and unfollow;
                     getNewsFeed O(k log k) for k followed users, plus 10
                     heap operations
    Space Complexity: O(T + F) - all tweets and all follow relations
*/
class Twitter {
  int time = 0;
  unordered_map<int, vector<pair<int, int>>> tweets;  // user -> {time, tweetId}, oldest first
  unordered_map<int, unordered_set<int>> following;

 public:
  void postTweet(int userId, int tweetId) { tweets[userId].push_back({time++, tweetId}); }

  vector<int> getNewsFeed(int userId) {
    unordered_set<int> sources = following[userId];
    sources.insert(userId);  // own tweets are part of the feed

    priority_queue<tuple<int, int, int>> newest;  // {time, user, index in tweets[user]}
    for (int u : sources) {
      auto& list = tweets[u];
      if (!list.empty()) newest.push({list.back().first, u, (int)list.size() - 1});
    }

    vector<int> feed;
    while (!newest.empty() && feed.size() < 10) {
      auto [t, u, i] = newest.top();
      newest.pop();
      feed.push_back(tweets[u][i].second);
      if (i > 0) newest.push({tweets[u][i - 1].first, u, i - 1});  // next newest of the same user
    }
    return feed;
  }

  void follow(int followerId, int followeeId) { following[followerId].insert(followeeId); }
  void unfollow(int followerId, int followeeId) { following[followerId].erase(followeeId); }
};

void printFeed(const string& label, const vector<int>& feed) {
  cout << label << " [";
  for (int i = 0; i < (int)feed.size(); ++i) cout << (i ? ", " : "") << feed[i];
  cout << "]" << endl;
}

int main() {
  Twitter t;
  t.postTweet(1, 5);
  printFeed("feed of 1:", t.getNewsFeed(1));                 // [5]
  t.follow(1, 2);
  t.postTweet(2, 6);
  printFeed("after following 2:", t.getNewsFeed(1));         // [6, 5]
  t.unfollow(1, 2);
  printFeed("after unfollowing 2:", t.getNewsFeed(1));       // [5]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: getNewsFeed(1)   (answer = [14, 13, 12, 11])
    ==========================================================================

    User 1 follows user 2. Tweets were posted in this order:

      time:    0    1    2    3
      user:    1    2    2    1
      tweet:  11   12   13   14

      tweets[1] = [(0,11), (3,14)]      tweets[2] = [(1,12), (2,13)]

    --------------------------------------------------------------------------
    Setup
      sources      {1, 2}
      push last    heap = [(3, user 1, i 1), (2, user 2, i 1)]
    --------------------------------------------------------------------------
    pop (3, user 1, i 1)
      feed         [14]
      push i 0     heap = [(2, user 2, i 1), (0, user 1, i 0)]
    --------------------------------------------------------------------------
    pop (2, user 2, i 1)
      feed         [14, 13]
      push i 0     heap = [(1, user 2, i 0), (0, user 1, i 0)]
    --------------------------------------------------------------------------
    pop (1, user 2, i 0)
      feed         [14, 13, 12]
      i = 0        user 2 has no older tweet
    --------------------------------------------------------------------------
    pop (0, user 1, i 0)
      feed         [14, 13, 12, 11]      heap = []
    --------------------------------------------------------------------------
    RETURN [14, 13, 12, 11]

    The heap holds at most one tweet per source, so its size is the number of
    followed users, not the number of tweets.
*/
