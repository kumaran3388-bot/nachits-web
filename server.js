const express = require('express');
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Setup logging
app.use(morgan('dev'));

// Setup body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static assets from public/ folder
app.use(express.static(path.join(__dirname, 'public')));

// Path to log file for inquiries
const messagesFilePath = path.join(__dirname, 'data', 'messages.json');

// Ensure data folder and messages.json exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(messagesFilePath)) {
  fs.writeFileSync(messagesFilePath, JSON.stringify([]), 'utf8');
}

// Helper to read messages from JSON
const readMessages = () => {
  try {
    const data = fs.readFileSync(messagesFilePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading messages database:", err);
    return [];
  }
};

// Helper to write messages to JSON
const writeMessages = (messages) => {
  try {
    fs.writeFileSync(messagesFilePath, JSON.stringify(messages, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing messages database:", err);
  }
};

// --- ROUTES ---

// 1. Home Page Route
app.get('/', (req, res) => {
  res.render('index', {
    title: "NACH IT Services Chennai | AMC, Servers, Cloud & Networking"
  });
});

// 2. Submit Contact Inquiry Endpoint
app.post('/contact', (req, res) => {
  const { fname, femail, fphone, fservice, fcompany, fmessage } = req.body;
  
  if (!fname || !femail || !fservice) {
    return res.status(400).json({ success: false, error: 'Name, email, and service are required.' });
  }

  const newMessage = {
    id: Date.now(),
    name: fname,
    email: femail,
    phone: fphone || 'N/A',
    service: fservice,
    company: fcompany || 'N/A',
    message: fmessage || '',
    date: new Date().toLocaleString()
  };

  const messages = readMessages();
  messages.push(newMessage);
  writeMessages(messages);

  res.status(200).json({ success: true, message: 'Your message has been saved!' });
});

// 3. Admin Inbox Manager Page
app.get('/admin', (req, res) => {
  const messages = readMessages();
  res.render('admin', {
    title: "Admin Dashboard | NACH IT Services",
    messages: messages
  });
});

// 4. 404 Fallback Handler
app.use((req, res) => {
  res.status(404).send('<h1>404 Page Not Found</h1><p>The page you are looking for does not exist.</p><a href="/">Go Home</a>');
});

// 5. 500 Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('<h1>500 Internal Server Error</h1><p>Something went wrong on our end.</p>');
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
