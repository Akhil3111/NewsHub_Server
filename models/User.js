const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// --- Pre-save Hook: Hash password before saving ---
// We remove the 'next' parameter and rely on the async function returning a Promise.
UserSchema.pre('save', async function () {
    // 1. Check if the password field hasn't been modified. If not, return (implicitly Promise.resolve())
    if (!this.isModified('password')) {
        return; // Return immediately, stopping the hook execution
    }

    // 2. Hash the password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);

    // 3. No explicit return or next() is needed, as the function completes successfully.
    // The asynchronous hook implicitly tells Mongoose to proceed once the promise resolves.
});

// --- Instance Method: Compare passwords ---
UserSchema.methods.matchPassword = async function (enteredPassword) {
    // Uses bcrypt's built-in comparison method
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);