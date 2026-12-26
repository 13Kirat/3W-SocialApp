/**
 * Renders the real app with native modules and the server faked, then walks
 * through log in -> feed -> like -> comments -> profile.
 */
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text, TextInput } from 'react-native';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('@react-native-vector-icons/material-design-icons', () => 'Icon');
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));

const post = {
  id: 'p1',
  author: { id: 'u2', name: 'Arjun', username: 'arjun1' },
  text: 'Good Morning #sunrise',
  imageUrl: null,
  likesCount: 0,
  commentsCount: 1,
  likedBy: [],
  likedByMe: false,
  isMine: false,
  isFollowingAuthor: false,
  createdAt: new Date().toISOString(),
};

const RESPONSES = {
  'POST /api/auth/login': { token: 't', user: { id: 'u1', name: 'Priya', username: 'priya1', email: 'p@x.com' } },
  'GET /api/posts': { posts: [post], nextCursor: null },
  'PUT /api/posts/p1/like': { likedByMe: true, likesCount: 1, likedBy: ['priya1'] },
  'GET /api/posts/p1/comments': {
    comments: [{ id: 'c1', name: 'Priya', username: 'priya1', text: 'Nice one', createdAt: new Date().toISOString() }],
    hasMore: false,
  },
};

beforeAll(() => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const key = `${options.method || 'GET'} ${url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]}`;
    const body = RESPONSES[key];
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body };
  });
});

const flush = () => act(() => new Promise(resolve => setTimeout(resolve, 20)));

test('log in, see the feed, like, open comments and visit the profile', async () => {
  let app;
  await act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  await flush();

  const screen = () =>
    app.root
      .findAllByType(Text)
      .map(node => [node.props.children].flat(3).filter(child => typeof child === 'string').join(''))
      .join('|');
  // Matches anything tappable; the last match is the innermost one.
  const tappable = predicate => app.root.findAll(node => typeof node.props.onPress === 'function' && predicate(node));
  const press = async predicate => {
    await act(async () => tappable(predicate).at(-1).props.onPress());
    await flush();
  };
  const labelled = label => node => node.props.accessibilityLabel === label;
  const withText = text => node => node.findAllByType(Text).some(child => child.props.children === text);

  expect(screen()).toContain('Welcome back');
  const [email, password] = app.root.findAllByType(TextInput);
  await act(async () => {
    email.props.onChangeText('p@x.com');
    password.props.onChangeText('secret123');
  });
  await press(withText('Log in'));
  expect(screen()).toContain('Create Post');
  expect(screen()).toContain('Arjun');

  await press(labelled('Like (0)'));
  expect(tappable(labelled('Like (1)'))).not.toHaveLength(0);
  expect(screen()).toContain('Liked by priya1');

  await press(labelled('Comments (1)'));
  expect(screen()).toContain('Nice one');
  await press(labelled('Close'));

  await press(withText('Profile'));
  expect(screen()).toContain('Your posts');

  act(() => app.unmount());
});
