
const express = require("express");
const fs = require("fs");

const PORT = 3000;
const DB_FILE = "books.json";

const app = express();
app.use(express.json());

if (!fs.existsSync(DB_FILE)) {
  const defaultBooks = [
    { id: "b1", title: "Node.js Asoslari", author: "John Doe", year: 2024 },
    { id: "b2", title: "JavaScript Fundamentals", author: "Jane Doe", year: 2023 },
    { id: "b3", title: "Learning HTML & CSS", author: "Alex Smith", year: 2022 }
  ];
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultBooks, null, 2));
}

function readBooks() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeBooks(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

app.get("/books", (req, res) => {
  res.json(readBooks());
});

app.get("/books/:id", (req, res) => {
  const books = readBooks();
  const book = books.find(b => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ message: "Kitob yoq" });
  }
  res.json(book);
});

app.post("/books", (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    return res.status(400).json({ message: "notugri malumot" });
  }
  const books = readBooks();
  const newBook = { id: generateId(), title, author, year };
  books.push(newBook);
  writeBooks(books);
  res.status(201).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    return res.status(400).json({ message: "Xato,notugri malumot" });
  }
  const books = readBooks();
  const index = books.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Kitob yoq" });
  }
  const updatedBook = { id: req.params.id, title, author, year };
  books[index] = updatedBook;
  writeBooks(books);
  res.json(updatedBook);
});

app.delete("/books/:id", (req, res) => {
  const books = readBooks();
  const index = books.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Kitob yoq" });
  }
  const deleted = books.splice(index, 1);
  writeBooks(books);
  res.json({ message: "Kitob ochdi", deleted });
});

app.get("/test-all", (req, res) => {
  const result = {};
  let books = readBooks();

  result.getAll = books;

  const newBook = { id: generateId(), title: "Test Kitob", author: "Test Muallif", year: 2025 };
  books.push(newBook);
  writeBooks(books);
  result.post = newBook;

  const getById = books.find(b => b.id === newBook.id);
  result.getById = getById;

  const updatedBook = { id: newBook.id, title: "Yangi Kitob", author: "kimdir", year: "Qachondir"};
  const index = books.findIndex(b => b.id === newBook.id);
  books[index] = updatedBook;
  writeBooks(books);
  result.put = updatedBook;

  books.splice(index, 1);
  writeBooks(books);
  result.delete = { message: "Kitob ochpdi", id: newBook.id };

  res.json(result);
});

app.use((req, res) => {
  res.status(404).json({ message: "xatolik" });
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da islayapti`);
});
