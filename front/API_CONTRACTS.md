# 📋 Contrats API - Modèles de Requêtes/Réponses

## 🔐 Authentification

### POST /auth/register

**Requête:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Réponse Succès (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "createdAt": "2024-05-12T10:30:00Z"
  }
}
```

**Réponse Erreur (400):**

```json
{
  "message": "Utilisateur avec cet email existe déjà",
  "error": "USER_ALREADY_EXISTS"
}
```

---

### POST /auth/login

**Requête:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Réponse Succès (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "user"
  }
}
```

**Réponse Erreur (401):**

```json
{
  "message": "Email ou mot de passe incorrect",
  "error": "INVALID_CREDENTIALS"
}
```

---

### POST /auth/refresh-token

**Requête:** (Header: `Authorization: Bearer {refreshToken}`)

```
Pas de body requis
```

**Réponse Succès (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 📝 Transcriptions

### POST /transcriptions/upload

**Requête:** (multipart/form-data)

```
Content-Type: multipart/form-data
Headers: Authorization: Bearer {token}

Body:
- audio: File (audio/wav, audio/mp3, etc.)
- title: string (optionnel)
```

**Réponse Succès (200):**

```json
{
  "id": 42,
  "title": "recording.wav",
  "text": "Ceci est le texte transcrit de l'audio",
  "confidence": 95.5,
  "language": "fr",
  "duration": 120,
  "status": "completed",
  "date": "2024-05-12T10:30:00Z",
  "createdAt": "2024-05-12T10:30:00Z"
}
```

**Réponse Erreur (400):**

```json
{
  "message": "Fichier audio invalide ou format non supporté",
  "error": "INVALID_AUDIO_FILE"
}
```

---

### GET /transcriptions

**Requête:** (Query Parameters)

```
?limit=10&offset=0&sort=date&order=desc
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "data": [
    {
      "id": 42,
      "title": "Réunion stratégique",
      "text": "Contenu transcrit...",
      "confidence": 92.3,
      "language": "fr",
      "duration": 3600,
      "status": "completed",
      "date": "2024-05-12T10:30:00Z"
    },
    {
      "id": 41,
      "title": "Interview client",
      "text": "...",
      "confidence": 88.5,
      "language": "fr",
      "duration": 1800,
      "status": "completed",
      "date": "2024-05-11T14:15:00Z"
    }
  ],
  "pagination": {
    "total": 127,
    "limit": 10,
    "offset": 0,
    "pages": 13
  }
}
```

---

### GET /transcriptions/:id

**Requête:**

```
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "id": 42,
  "title": "Réunion stratégique",
  "text": "Texte complet de la transcription...",
  "confidence": 92.3,
  "language": "fr",
  "duration": 3600,
  "status": "completed",
  "date": "2024-05-12T10:30:00Z",
  "speaker_stats": {
    "total_speakers": 3,
    "speakers": [
      { "name": "Speaker 1", "duration": 1200, "percentage": 33 },
      { "name": "Speaker 2", "duration": 1500, "percentage": 42 },
      { "name": "Speaker 3", "duration": 900, "percentage": 25 }
    ]
  },
  "createdAt": "2024-05-12T10:30:00Z",
  "updatedAt": "2024-05-12T10:35:00Z"
}
```

**Réponse Erreur (404):**

```json
{
  "message": "Transcription non trouvée",
  "error": "TRANSCRIPTION_NOT_FOUND"
}
```

---

### PUT /transcriptions/:id

**Requête:**

```json
{
  "text": "Texte corrigé de la transcription",
  "title": "Nouveau titre"
}
```

**Réponse Succès (200):**

```json
{
  "id": 42,
  "title": "Nouveau titre",
  "text": "Texte corrigé de la transcription",
  "confidence": 92.3,
  "language": "fr",
  "duration": 3600,
  "status": "completed",
  "date": "2024-05-12T10:30:00Z",
  "updatedAt": "2024-05-12T11:00:00Z"
}
```

---

### DELETE /transcriptions/:id

**Requête:**

```
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "message": "Transcription supprimée avec succès",
  "id": 42
}
```

---

### GET /transcriptions/:id/export

**Requête:**

```
?format=txt
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):** (Fichier)

```
Content-Type: text/plain
Content-Disposition: attachment; filename="transcription.txt"

Contenu du fichier texte...
```

**Formats supportés:**

- `txt` - Fichier texte plain
- `docx` - Document Word
- `pdf` - Document PDF

---

### GET /transcriptions/search

**Requête:**

```
?q=mot&limit=20
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "data": [
    {
      "id": 42,
      "title": "Réunion stratégique",
      "excerpt": "...mot trouvé dans le contexte...",
      "matches": 3,
      "date": "2024-05-12T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 3,
    "limit": 20,
    "offset": 0
  }
}
```

---

## 📊 Dashboard

### GET /dashboard/stats

**Requête:**

```
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "total": 127,
  "thisMonth": 45,
  "thisWeek": 12,
  "avgDuration": "2h 15m",
  "avgConfidence": 91.2,
  "totalDuration": "285h 45m",
  "accuracy": "91.2%",
  "topLanguages": [
    { "language": "Français", "count": 95, "percentage": 75 },
    { "language": "Anglais", "count": 32, "percentage": 25 }
  ]
}
```

---

### GET /dashboard/recent

**Requête:**

```
?limit=5
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "data": [
    {
      "id": 127,
      "title": "Réunion d'équipe",
      "confidence": 94.2,
      "date": "2024-05-12T14:30:00Z"
    },
    {
      "id": 126,
      "title": "Appel client",
      "confidence": 88.5,
      "date": "2024-05-12T10:15:00Z"
    }
  ]
}
```

---

### GET /dashboard/activity

**Requête:**

```
?limit=10
Headers: Authorization: Bearer {token}
```

**Réponse Succès (200):**

```json
{
  "data": [
    {
      "id": 1,
      "action": "upload",
      "description": "Fichier 'meeting.wav' téléchargé",
      "timestamp": "2024-05-12T14:30:00Z"
    },
    {
      "id": 2,
      "action": "update",
      "description": "Transcription #42 mise à jour",
      "timestamp": "2024-05-12T14:15:00Z"
    }
  ]
}
```

---

## 👥 Admin

### GET /admin/users

**Requête:**

```
?limit=20&offset=0
Headers: Authorization: Bearer {token}
Headers: X-Admin-Role: admin (ou vérification role dans token)
```

**Réponse Succès (200):**

```json
{
  "data": [
    {
      "id": 1,
      "email": "user1@example.com",
      "role": "user",
      "transcriptions_count": 45,
      "createdAt": "2024-01-15T10:30:00Z"
    },
    {
      "id": 2,
      "email": "user2@example.com",
      "role": "user",
      "transcriptions_count": 82,
      "createdAt": "2024-02-20T14:15:00Z"
    }
  ],
  "pagination": {
    "total": 156,
    "limit": 20,
    "offset": 0
  }
}
```

---

### GET /admin/stats

**Requête:**

```
Headers: Authorization: Bearer {token} (admin)
```

**Réponse Succès (200):**

```json
{
  "total_users": 156,
  "active_users": 89,
  "total_transcriptions": 4523,
  "total_duration": "8942h",
  "avg_transcription_confidence": 91.5,
  "system_uptime": "99.8%",
  "storage_used": "145 GB",
  "storage_total": "500 GB",
  "api_calls_today": 12450,
  "top_users": [
    { "email": "user1@example.com", "transcriptions": 450 },
    { "email": "user2@example.com", "transcriptions": 382 }
  ]
}
```

---

## 🛠️ Format Standard des Erreurs

### Tous les Endpoints

**En cas d'erreur, le backend doit retourner:**

```json
{
  "message": "Description de l'erreur en français",
  "error": "ERROR_CODE",
  "status": 400,
  "timestamp": "2024-05-12T14:30:00Z"
}
```

**Codes d'erreur courants:**

```
401 UNAUTHORIZED - Token invalide ou expiré
403 FORBIDDEN - Accès refusé (permissions insuffisantes)
404 NOT_FOUND - Ressource introuvable
400 BAD_REQUEST - Données invalides
500 INTERNAL_SERVER_ERROR - Erreur serveur
```

---

## 💡 Bonnes Pratiques

1. **Dates ISO8601:** `2024-05-12T14:30:00Z`
2. **Toujours retourner `message`** en français
3. **Pagination:** `limit`, `offset`, `total`
4. **Timestamps:** `createdAt`, `updatedAt`
5. **Status HTTP appropriés:** 200, 201, 400, 401, 403, 404, 500
6. **Valider le token** dans chaque endpoint sécurisé

---

## 📱 Exemple d'Implémentation Backend (Node.js/Express)

```javascript
// authRoutes.js
router.post("/auth/register", async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      message: "Email et mot de passe requis",
      error: "MISSING_FIELDS",
    });
  }

  // Créer l'utilisateur
  const user = await User.create({ email, password });
  const token = generateJWT(user.id);

  res.status(200).json({
    token,
    user: { id: user.id, email: user.email },
  });
});

// Middleware pour vérifier le token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({
      message: "Token requis",
      error: "NO_TOKEN",
    });
  }

  try {
    req.user = verifyJWT(token);
    next();
  } catch (err) {
    res.status(401).json({
      message: "Token invalide",
      error: "INVALID_TOKEN",
    });
  }
};

// Endpoint protégé
router.get("/transcriptions", authMiddleware, async (req, res) => {
  const transcriptions = await Transcription.find({ userId: req.user.id });
  res.json({ data: transcriptions });
});
```

---

**Version:** 1.0  
**Dernière mise à jour:** 2024-05-12  
**Auteur:** VocalTrack Team
