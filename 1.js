app.get('/test-all', (req, res) => {
  let result = {};
  const books = readBooks();
  result.getAll = books;
  const newBook = { title: "Test Kitob", author: "Test Muallif", year: 2025 };
  const newBookObj = { id: generateId(), ...newBook };
  books.push(newBookObj);
  writeBooks(books);
  result.post = newBookObj;
  const getById = books.find(b => b.id === newBookObj.id);
  result.getById = getById;
  const updatedBook = { id: newBookObj.id, title: "Yangilangan Kitob", author: "Test Muallif", year: 2026 };
  const index = books.findIndex(b => b.id === newBookObj.id);
  books[index] = updatedBook;
  writeBooks(books);
  result.put = updatedBook;
  books.splice(index, 1);
  writeBooks(books);
  result.delete = { message: "Kitob o‘chirildi", id: newBookObj.id };

  res.json(result);
});
const express = require("express");
const fs = require("fs");

const PORT = 3000;
const DB_FILE = "books.json";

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


const app = express();
app.use(express.json());

app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.get("/books/:id", (req, res) => {
  const books = readBooks();
  const book = books.find(b => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ message: "Kitob topilmadi" });
  }
  res.json(book);
});

app.post("/books", (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ message: "JSON formatda yuboring" });
    }
    if (!data.title || !data.author || !data.year) {
      return res.status(400).json({ message: "Noto‘g‘ri ma’lumot" });
    }
    const books = readBooks();
    const newBook = { id: generateId(), ...data };
    books.push(newBook);
    writeBooks(books);
    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ message: "Server xatosi", error: err.message });
  }
});

app.put("/books/:id", (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ message: "JSON formatda yuboring" });
    }
    if (!data.title || !data.author || !data.year) {
      return res.status(400).json({ message: "Noto‘g‘ri ma’lumot" });
    }
    const books = readBooks();
    const index = books.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: "Kitob topilmadi" });
    }
    const updatedBook = { id: req.params.id, ...data };
    books[index] = updatedBook;
    writeBooks(books);
    res.json(updatedBook);
  } catch (err) {
    res.status(500).json({ message: "Server xatosi", error: err.message });
  }
});

app.delete("/books/:id", (req, res) => {
  const books = readBooks();
  const index = books.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Kitob topilmadi" });
  }
  books.splice(index, 1);
  writeBooks(books);
  res.json({ message: "Kitob o‘chirildi" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishlayapti`);
});
