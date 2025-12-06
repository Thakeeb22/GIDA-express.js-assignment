const express = require('express');
const app = express();
app.use(express.json());

// ======= In-Memory Database =======
let authors = [
  { id: 1, name: 'Chinua Achebe', country: 'Nigeria' },
  { id: 2, name: 'Wole Soyinka', country: 'Nigeria' }
];

let books = [
  { id: 1, title: 'Things Fall Apart', authorId: 1, price: 2500, genre: 'Fiction' },
  { id: 2, title: 'Ake', authorId: 1, price: 2000, genre: 'Biography' }
];

// ======= Custom Error Classes =======
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 404;
  }
}

// ======= Author Routes =======
app.get('/api/authors', (req, res) => res.json(authors));

app.get('/api/authors/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const author = authors.find(a => a.id === id);
  if (!author) return next(new NotFoundError(`Author with ID ${id} not found`));
  const authorBooks = books.filter(b => b.authorId === id);
  res.json({ ...author, books: authorBooks });
});

app.post('/api/authors', (req, res, next) => {
  const { name, country } = req.body;
  if (!name || name.length < 2 || !country) return next(new ValidationError('Invalid author data'));
  const id = authors.length + 1;
  const newAuthor = { id, name, country };
  authors.push(newAuthor);
  res.status(201).json(newAuthor);
});

app.put('/api/authors/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const author = authors.find(a => a.id === id);
  if (!author) return next(new NotFoundError(`Author with ID ${id} not found`));
  const { name, country } = req.body;
  if (!name || !country) return next(new ValidationError('Invalid author data'));
  author.name = name;
  author.country = country;
  res.json(author);
});

app.delete('/api/authors/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const index = authors.findIndex(a => a.id === id);
  if (index === -1) return next(new NotFoundError(`Author with ID ${id} not found`));
  authors.splice(index, 1);
  books = books.filter(b => b.authorId !== id);
  res.status(204).send();
});

// ======= Book Routes =======
app.get('/api/books', (req, res) => {
  let filteredBooks = books;
  const { genre, minPrice, maxPrice } = req.query;
  if (genre) filteredBooks = filteredBooks.filter(b => b.genre === genre);
  if (minPrice) filteredBooks = filteredBooks.filter(b => b.price >= parseFloat(minPrice));
  if (maxPrice) filteredBooks = filteredBooks.filter(b => b.price <= parseFloat(maxPrice));
  res.json(filteredBooks);
});

app.get('/api/books/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return next(new NotFoundError(`Book with ID ${id} not found`));
  const author = authors.find(a => a.id === book.authorId);
  res.json({ ...book, author });
});

app.post('/api/books', (req, res, next) => {
  const { title, authorId, price, genre } = req.body;
  if (!title || !authorId || !price || price <= 0 || !authors.find(a => a.id === authorId)) {
    return next(new ValidationError('Invalid book data'));
  }
  const id = books.length + 1;
  const newBook = { id, title, authorId, price, genre: genre || 'Uncategorized' };
  books.push(newBook);
  res.status(201).json(newBook);
});

app.patch('/api/books/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return next(new NotFoundError(`Book with ID ${id} not found`));
  const { title, price, genre } = req.body;
  if (title) book.title = title;
  if (price) book.price = price;
  if (genre) book.genre = genre;
  res.json(book);
});

app.delete('/api/books/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const index = books.findIndex(b => b.id === id);
  if (index === -1) return next(new NotFoundError(`Book with ID ${id} not found`));
  books.splice(index, 1);
  res.status(204).send();
});

// ======= Nested Route =======
app.get('/api/authors/:authorId/books', (req, res, next) => {
  const authorId = parseInt(req.params.authorId);
  if (!authors.find(a => a.id === authorId)) return next(new NotFoundError(`Author with ID ${authorId} not found`));
  const authorBooks = books.filter(b => b.authorId === authorId);
  res.json(authorBooks);
});

// ======= 404 Handler =======
app.use((req, res, next) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

// ======= Global Error Handler =======
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ status: 'error', message: err.message });
});

// ======= Start Server =======
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
