import { likedBySummary, timeAgo } from '../src/utils/format';

test('timeAgo describes elapsed time', () => {
  expect(timeAgo(new Date())).toBe('just now');
  expect(timeAgo(Date.now() - 2 * 3600 * 1000)).toBe('2 hours ago');
});

test('likedBySummary names two people and counts the rest', () => {
  expect(likedBySummary([], 0)).toBe('');
  expect(likedBySummary(['a'], 1)).toBe('Liked by a');
  expect(likedBySummary(['a', 'b', 'c'], 5)).toBe('Liked by a, b and 3 others');
});
