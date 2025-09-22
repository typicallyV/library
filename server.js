const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const Borrow = require("./models/Borrow");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// Search books from Google Books
app.get("/api/books", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: "Query required" });

    const response = await axios.get(
      `https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=10`
    );

    const books = (response.data.items || []).map(book => ({
      id: book.id,
      title: book.volumeInfo.title,
      authors: book.volumeInfo.authors || [],
      thumbnail: book.volumeInfo.imageLinks?.thumbnail || "",
      description: book.volumeInfo.description || ""
    }));

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Error fetching books", error });
  }
});

//POST FEATURE TO BORROW
app.post("/api/borrow", async (req, res) => {
  try {
    const { bookId, bookTitle, authors, thumbnail, userName, contact } = req.body;
    if (!bookId || !bookTitle || !userName || !contact)
      return res.status(400).json({ message: "Missing fields" });

    const newBorrow = new Borrow({ bookId, bookTitle, authors, thumbnail, userName, contact });
    await newBorrow.save();
    res.json(newBorrow);
  } catch (error) {
    res.status(500).json({ message: "Error saving borrow info", error });
  }
});

//FETCH DETAILS OF BOOK FROM USER
app.get("/api/borrow/:userName", async (req, res) => {
  try {
    const borrows = await Borrow.find({ userName: req.params.userName });
    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: "Error fetching borrows", error });
  }
});

//UPDATING BORROW INFORMATION
app.put("/api/borrow/:id", async (req, res) => {
  try {
    const updated = await Borrow.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating borrow", error });
  }
});

//DELETE OPTION
app.delete("/api/borrow/:id", async (req, res) => {
  try {
    await Borrow.findByIdAndDelete(req.params.id);
    res.json({ message: "Book returned successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting borrow", error });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
