const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { readObjectId } = require('../utils/validate');

function setFollow(following) {
  return async (req, res) => {
    const targetId = readObjectId(req.params.id, 'user id');
    if (targetId.equals(req.user._id)) throw new HttpError(400, 'You cannot follow yourself');
    if (!(await User.exists({ _id: targetId }))) throw new HttpError(404, 'User not found');

    await User.updateOne(
      { _id: req.user._id },
      following ? { $addToSet: { following: targetId } } : { $pull: { following: targetId } }
    );
    res.json({ isFollowing: following });
  };
}

module.exports = { follow: setFollow(true), unfollow: setFollow(false) };
