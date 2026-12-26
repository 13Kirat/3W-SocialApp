import { errorMessage, normalizeApiUrl } from '../src/api/errors';

test('normalizeApiUrl repairs common address mistakes', () => {
  expect(normalizeApiUrl('api.example.com')).toBe('https://api.example.com');
  expect(normalizeApiUrl('https://api.example.com/api/')).toBe('https://api.example.com');
  expect(normalizeApiUrl('10.0.2.2:5000')).toBe('http://10.0.2.2:5000');
});

test('errorMessage prefers the server text and otherwise names the action', () => {
  expect(errorMessage('sign up', 409, 'Email taken')).toBe('Email taken');
  expect(errorMessage('sign up', 502)).toContain('Could not sign up: the server is starting up');
});
