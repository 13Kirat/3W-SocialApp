// Fills a running local API with demo accounts and posts: npm run seed
// Demo logins: priya@example.com / demo1234 and arjun@example.com / demo1234
const API = process.env.API_URL || 'http://localhost:5000';
const PASSWORD = 'demo1234';

// Never write demo data to a deployed API.
if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]?/.test(API)) {
  console.error('The seed script only runs against a local API.');
  process.exit(1);
}

async function call(path, { token, method = 'POST', body } = {}) {
  const response = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`${path}: ${data.message}`);
  return data;
}

async function account(name, email) {
  try {
    return await call('/auth/signup', { body: { name, email, password: PASSWORD } });
  } catch {
    return call('/auth/login', { body: { email, password: PASSWORD } });
  }
}

(async () => {
  const priya = await account('Priya Sharma', 'admin@example.com');
  const arjun = await account('Arjun Mehta', 'kirat@example.com');

  const post = async (user, text) => (await call('/posts', { token: user.token, body: { text } })).post;
  const first = await post(arjun, 'Good Morning 🌄');
  const second = await post(priya, 'Think, code, build! Shipping my first full stack app today. #React #NodeJS #MongoDB');
  await post(arjun, 'Weekend plan: finish the leaderboard feature and finally sleep. 😄');

  await call(`/posts/${first.id}/like`, { token: priya.token, method: 'PUT' });
  await call(`/posts/${second.id}/like`, { token: arjun.token, method: 'PUT' });
  await call(`/posts/${second.id}/comments`, { token: arjun.token, body: { text: 'Congrats! Looks great 🔥' } });
  console.log('Demo data created.');
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
