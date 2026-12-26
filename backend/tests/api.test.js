const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

// Smallest valid PNG (1x1 pixel).
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

let mongo;
let alice;
let bob;

const api = () => request(app);
const as = (session) => ({ Authorization: `Bearer ${session.token}` });

async function signup(name, email) {
  const response = await api().post('/api/auth/signup').send({ name, email, password: 'secret123' });
  assert.equal(response.status, 201);
  return response.body;
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  alice = await signup('Alice', 'alice@example.com');
  bob = await signup('Bob', 'bob@example.com');
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('signup rejects duplicates and bad input; login checks the password', async () => {
  const duplicate = await api()
    .post('/api/auth/signup')
    .send({ name: 'Alice', email: 'ALICE@example.com', password: 'secret123' });
  assert.equal(duplicate.status, 409);

  const injection = await api().post('/api/auth/login').send({ email: { $ne: null }, password: 'x' });
  assert.equal(injection.status, 400);

  const wrong = await api().post('/api/auth/login').send({ email: 'alice@example.com', password: 'nope' });
  assert.equal(wrong.status, 401);

  const ok = await api().post('/api/auth/login').send({ email: 'alice@example.com', password: 'secret123' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.passwordHash, undefined);
});

test('a post needs text or an image, and either one is enough', async () => {
  const empty = await api().post('/api/posts').set(as(alice)).field('text', '  ');
  assert.equal(empty.status, 400);

  const textOnly = await api().post('/api/posts').set(as(alice)).send({ text: 'Hello world' });
  assert.equal(textOnly.status, 201);
  assert.equal(textOnly.body.post.imageUrl, null);

  const imageOnly = await api().post('/api/posts').set(as(alice)).attach('image', PNG, 'dot.png');
  assert.equal(imageOnly.status, 201);
  const image = await api().get(imageOnly.body.post.imageUrl);
  assert.equal(image.headers['content-type'], 'image/png');

  const fake = await api().post('/api/posts').set(as(alice)).attach('image', Buffer.from('<svg onload=alert(1)>'), 'x.png');
  assert.equal(fake.status, 400);

  const guest = await api().post('/api/posts').send({ text: 'no token' });
  assert.equal(guest.status, 401);
});

test('likes are counted once per user and record usernames', async () => {
  const { body } = await api().post('/api/posts').set(as(alice)).send({ text: 'Like me' });
  const url = `/api/posts/${body.post.id}/like`;

  await api().put(url).set(as(bob));
  const again = await api().put(url).set(as(bob));
  assert.equal(again.body.likesCount, 1);
  assert.deepEqual(again.body.likedBy, [bob.user.username]);

  const likes = await api().get(`/api/posts/${body.post.id}/likes`);
  assert.deepEqual(likes.body.usernames, [bob.user.username]);

  const removed = await api().delete(url).set(as(bob));
  assert.equal(removed.body.likesCount, 0);
  assert.equal((await api().delete(url).set(as(bob))).body.likesCount, 0);
});

test('comments are saved with usernames and paginated', async () => {
  const { body } = await api().post('/api/posts').set(as(alice)).send({ text: 'Discuss' });
  const url = `/api/posts/${body.post.id}/comments`;

  for (const text of ['one', 'two', 'three']) {
    assert.equal((await api().post(url).set(as(bob)).send({ text })).status, 201);
  }

  const latest = await api().get(`${url}?limit=2`);
  assert.deepEqual(latest.body.comments.map((c) => c.text), ['two', 'three']);
  assert.equal(latest.body.comments[0].username, bob.user.username);
  assert.equal(latest.body.hasMore, true);

  const older = await api().get(`${url}?limit=2&before=${latest.body.comments[0].id}`);
  assert.deepEqual(older.body.comments.map((c) => c.text), ['one']);
  assert.equal(older.body.hasMore, false);
});

test('feed pagination returns every post exactly once, for every sort', async () => {
  const total = (await api().get('/api/posts?limit=30')).body.posts.length;

  for (const sort of ['latest', 'liked', 'commented']) {
    const seen = [];
    let cursor = '';
    do {
      const { body, status } = await api().get(`/api/posts?sort=${sort}&limit=2&cursor=${cursor}`);
      assert.equal(status, 200);
      seen.push(...body.posts.map((p) => p.id));
      cursor = body.nextCursor;
    } while (cursor);

    assert.equal(seen.length, total, sort);
    assert.equal(new Set(seen).size, total, sort);
  }
});

test('follow filter, search and owner-only delete', async () => {
  assert.equal((await api().get('/api/posts?filter=following').set(as(bob))).body.posts.length, 0);
  await api().put(`/api/users/${alice.user.id}/follow`).set(as(bob));
  const following = await api().get('/api/posts?filter=following').set(as(bob));
  assert.ok(following.body.posts.length > 0);
  assert.equal(following.body.posts[0].isFollowingAuthor, true);

  const found = await api().get('/api/posts?q=hello%20wor');
  assert.equal(found.body.posts.length, 1);

  const { id } = found.body.posts[0];
  assert.equal((await api().delete(`/api/posts/${id}`).set(as(bob))).status, 404);
  assert.equal((await api().delete(`/api/posts/${id}`).set(as(alice))).status, 204);
});
