require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());

function userId() {
  const name = (process.env.FULL_NAME || 'john_doe').toLowerCase().replace(/\s+/g, '_');
  const dob = process.env.DOB_DDMMYYYY || '17091999';
  return `${name}_${dob}`;
}

function buildResponse(data) {
  const even = [], odd = [], alphabets = [], special = [];
  let sum = 0;

  // collect letters from every token (even from “mixed” strings) for concat_string
  const letters = [];

  for (const raw of data) {
    const s = String(raw);

    // gather letters for concat_string
    const onlyLetters = s.match(/[A-Za-z]/g) || [];
    letters.push(...onlyLetters);

    if (/^-?\d+$/.test(s)) {
      const n = parseInt(s, 10);
      (Math.abs(n) % 2 === 0 ? even : odd).push(s); // keep numbers as strings
      sum += n;
    } else if (/^[A-Za-z]+$/.test(s)) {
      alphabets.push(s.toUpperCase());
    } else {
      special.push(s);
    }
  }

  // reverse letters and apply alternating caps (Upper, lower, Upper, …)
  const concat_string = letters
    .reverse()
    .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join('');

  return {
    is_success: true,
    user_id: userId(),
    email: process.env.EMAIL || '',
    roll_number: process.env.ROLL_NUMBER || '',
    odd_numbers: odd,
    even_numbers: even,
    alphabets,
    special_characters: special,
    sum: String(sum),          // sum returned as a string :contentReference[oaicite:2]{index=2}
    concat_string
  };
}

app.post('/bfhl', (req, res) => {
  try {
    const data = Array.isArray(req.body?.data) ? req.body.data : null;
    if (!data) {
      return res.status(200).json({
        is_success: false,
        user_id: userId(),
        email: process.env.EMAIL || '',
        roll_number: process.env.ROLL_NUMBER || '',
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: '0',
        concat_string: '',
        error: "'data' must be an array"
      });
    }
    return res.status(200).json(buildResponse(data)); // respond 200 on success :contentReference[oaicite:3]{index=3}
  } catch {
    return res.status(200).json({
      is_success: false,
      user_id: userId(),
      email: process.env.EMAIL || '',
      roll_number: process.env.ROLL_NUMBER || '',
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: '0',
      concat_string: '',
      error: 'Internal error'
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
