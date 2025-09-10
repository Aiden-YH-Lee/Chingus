require("dotenv");

const express = require("express");
const app = express();
const port = 8080;
const registry = require('./routes/register_routes.js');
const session = require('express-session');
const cors = require('cors');
app.use(session({
  secret: 'nets2120_insecure',
  saveUninitialized: true,
  resave: true,
  cookie: { httpOnly: false, secure: false },
  resave: true,
})
);
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["POST", "PUT", "GET", "OPTIONS", "HEAD", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

registry.register_routes(app);

app.listen(port, () => {
  console.log(`Main app listening on port ${port}`);
});
