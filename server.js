// 1. Importer les modules nécessaires
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

// 2. Middleware
app.use(express.json());
app.use(cors());

// 3. Simuler une base de données avec un tableau
let missions = [];
let missionId = 1;

// 4. Définir les routes de l'API

// Route pour créer une mission (POST)
app.post('/api/missions', (req, res) => {
    const nouvelleMission = {
        id: missionId++,
        titre: req.body.titre,
        date: req.body.date, // Nouvelle propriété pour la date
        niveauDeMenace: req.body.niveauDeMenace,
        description: req.body.description,
        statut: req.body.statut || "en cours"
    };
    missions.push(nouvelleMission);
    console.log("Nouvelle mission créée :", nouvelleMission);
    res.status(201).json(nouvelleMission);
});

// Route pour récupérer toutes les missions (GET)
app.get('/api/missions', (req, res) => {
    res.json(missions);
});

// Route pour mettre à jour une mission (PUT)
app.put('/api/missions/:id', (req, res) => {
    const missionId = parseInt(req.params.id);
    const missionIndex = missions.findIndex(m => m.id === missionId);

    if (missionIndex > -1) {
        missions[missionIndex] = {
            ...missions[missionIndex],
            titre: req.body.titre,
            date: req.body.date,
            niveauDeMenace: req.body.niveauDeMenace,
            description: req.body.description,
            statut: req.body.statut
        };
        console.log("Mission mise à jour :", missions[missionIndex]);
        res.json(missions[missionIndex]);
    } else {
        res.status(404).send('Mission non trouvée.');
    }
});

// Route pour supprimer une mission (DELETE)
app.delete('/api/missions/:id', (req, res) => {
    const missionId = parseInt(req.params.id);
    const missionIndex = missions.findIndex(m => m.id === missionId);

    if (missionIndex > -1) {
        missions.splice(missionIndex, 1);
        console.log("Mission supprimée :", missionId);
        res.status(204).send();
    } else {
        res.status(404).send('Mission non trouvée.');
    }
});

// 5. Lancer le serveur
app.listen(PORT, () => {
    console.log(`Le serveur Sentinels of Hope est opérationnel sur http://localhost:${PORT}`);
});