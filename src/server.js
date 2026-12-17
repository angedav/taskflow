require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Permet au serveur de lire les données JSON envoyées par un formulaire ou une API
app.use(express.json());

// Route de test ("health check") pour vérifier que le serveur vit
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Bienvenue sur TaskFlow API !',
    timestamp: new Date().toISOString()
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur TaskFlow démarré sur http://localhost:${PORT}`);
});