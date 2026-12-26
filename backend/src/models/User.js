const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    username: { type: String, required: true, unique: true, lowercase: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

/** Shape of a user that is safe to send to clients. */
userSchema.methods.toPublic = function toPublic() {
  return { id: this.id, name: this.name, username: this.username, email: this.email };
};

module.exports = mongoose.model('User', userSchema);
