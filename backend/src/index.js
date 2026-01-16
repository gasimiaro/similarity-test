import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import { generateKey, encrypt } from "./crypto.js";
import { fingerprint, jaccard } from "./similarity.js";
import { decrypt } from "./crypto.js";

const app = express();

/**
 * =========================
 * MIDDLEWARES
 * =========================
 */

// Autoriser le frontend (Vite / React)
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);

// Parser JSON
app.use(express.json());

/**
 * =========================
 * ROUTES
 * =========================
 */

/**
 * POST /ideas
 * - reçoit : title, description
 * - chiffre la description
 * - calcule les empreintes
 * - compare avec les idées existantes
 * - sauvegarde en base
 * - retourne similarité + clé
 */
app.post("/ideas", async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        error: "Titre et description requis",
      });
    }

    // 1. Générer une clé utilisateur (NON stockée)
    const key = generateKey();

    // 2. Chiffrer la description
    const encryptedDesc = encrypt(description, key);

    // 3. Générer les empreintes (titre + description)
    const prints = fingerprint(`${title} ${description}`);

    // 4. Récupérer les empreintes existantes
    const { rows } = await pool.query(
      "SELECT fingerprint FROM ideas"
    );

    // 5. Calculer la similarité max
    let maxSimilarity = 0;
    for (const row of rows) {
      const score = jaccard(prints, row.fingerprint);
      if (score > maxSimilarity) {
        maxSimilarity = score;
      }
    }

    // 6. Insérer l’idée en base
    await pool.query(
      `
      INSERT INTO ideas (title, encrypted_desc, fingerprint)
      VALUES ($1, $2, $3)
      `,
      [title, encryptedDesc, prints]
    );

    // 7. Réponse
    res.json({
      message: "Idée enregistrée avec succès",
      similarity: maxSimilarity,
      decryptionKey: key, // ⚠️ à sauvegarder par le client
    });
  } catch (err) {
    console.error("Erreur /ideas :", err);
    res.status(500).json({
      error: "Erreur serveur",
    });
  }
});

/**
 * =========================
 * SERVER
 * =========================
 */

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
app.get("/ideas", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, created_at FROM ideas ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});
app.get("/ideas", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, created_at FROM ideas ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

app.post("/ideas/:id/decrypt", async (req, res) => {
  try {
    const { id } = req.params;
    const { key } = req.body;

    const { rows } = await pool.query(
      "SELECT encrypted_desc FROM ideas WHERE id = $1",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Idée introuvable" });
    }

    try {
      const decrypted = decrypt(rows[0].encrypted_desc, key);
      res.json({ description: decrypted });
    } catch {
      res.status(400).json({ error: "Clé invalide" });
    }
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});
