const HttpError = require('./HttpError');
const { readObjectId } = require('./validate');

/**
 * Cursor pagination: the cursor remembers the last item of a page, so the next
 * query seeks straight to it through an index. Unlike skip/offset it stays fast
 * on deep pages and does not repeat items when new posts arrive.
 */
function encodeCursor(post, sortField) {
  const payload = { id: String(post._id) };
  if (sortField) payload.value = post[sortField];
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

/** Returns the MongoDB condition that selects items after the cursor. */
function cursorCondition(cursor, sortField) {
  let payload;
  try {
    payload = JSON.parse(Buffer.from(String(cursor), 'base64url').toString('utf8'));
  } catch {
    throw new HttpError(400, 'Invalid cursor');
  }

  const id = readObjectId(payload?.id, 'cursor');
  if (!sortField) return { _id: { $lt: id } };

  const value = payload.value;
  if (!Number.isInteger(value)) throw new HttpError(400, 'Invalid cursor');
  return { $or: [{ [sortField]: { $lt: value } }, { [sortField]: value, _id: { $lt: id } }] };
}

module.exports = { encodeCursor, cursorCondition };
