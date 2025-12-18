const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const axios = require('axios');
const Message = require('../models/Message');

router.post('/chat', [
  body('projectId').notEmpty().withMessage('L'\''ID du projet est requis'),
  body('message').notEmpty().withMessage('Le message est requis')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { projectId, message } = req.body;

    const userMessage = new Message({ projectId, content: message, sender: 'user' });
    await userMessage.save();

    const response = await axios.post(
      'https://api.example.com/agent/chat',
      { message, projectId },
      { headers: { 'Authorization': Bearer  } }
    );

    const agentMessage = new Message({ projectId, content: response.data.reply, sender: 'agent' });
    await agentMessage.save();

    res.json({ reply: response.data.reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
