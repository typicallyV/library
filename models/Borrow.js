 const mongoose = require("mongoose");

const borrowSchema = new mongoose.Schema({
  bookId: { type: String, required: true },
  bookTitle: { type: String, required: true },
  authors: [String],
  thumbnail: String,
  userName: { type: String, required: true },
  contact: { type: String, required: true },
  borrowedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Borrow", borrowSchema);
