import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v1';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

let accessToken = null;
let tokenExpiry = 0;

// Données mock pour l'authentification locale
const mockUsers = [
  { id: 1, email: 'demo@example.com', password: 'demo123', name: 'Utilisateur Demo' },
  { id: 2, email: 'test@example.com', password: 'test123', name: 'Utilisateur Test' }
];

// Fonction pour générer un token mock
const generateMockToken = (email) => {
  return btoa(`mock-token-${email}-${Date.now()}`);
};

// Client Axios pour l'API backend
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
});

// --- Authentication Service (Mock Local) ---
export const authService = {
  async login(email, password) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 500));

    // Vérifier si l'utilisateur existe dans les données mock
    const user = mockUsers.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('Email ou mot de passe incorrect');
    }

    // Générer un token mock
    const token = generateMockToken(email);
    const userData = { id: user.id, email: user.email, name: user.name };

    // Stocker localement
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    accessToken = token;

    return {
      token,
      user: userData,
      message: 'Connexion réussie'
    };
  },

  async register(email, password) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 500));

    // Vérifier si l'utilisateur existe déjà
    if (mockUsers.some(u => u.email === email)) {
      throw new Error('Cet email est déjà utilisé');
    }

    // Créer un nouvel utilisateur mock
    const newUser = {
      id: mockUsers.length + 1,
      email,
      password,
      name: email.split('@')[0]
    };

    mockUsers.push(newUser);

    // Générer un token mock
    const token = generateMockToken(email);
    const userData = { id: newUser.id, email: newUser.email, name: newUser.name };

    // Stocker localement
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    accessToken = token;

    return {
      token,
      user: userData,
      message: 'Inscription réussie'
    };
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    accessToken = null;
  },

  getToken() {
    return localStorage.getItem('token') || accessToken;
  },

  // Fonction pour afficher les utilisateurs disponibles (démo)
  getMockUsers() {
    return mockUsers.map(({ id, email, name }) => ({ id, email, name }));
  }
};

// Intercepteur pour ajouter le token aux requêtes
apiClient.interceptors.request.use((config) => {
  const token = authService.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Données mock pour les transcriptions
const mockTranscriptions = [
  {
    id: 1,
    title: 'Réunion d\'équipe',
    text: 'Bonjour à tous. Aujourd\'hui nous allons discuter des dernières avancées du projet. Commençons par les points positifs...',
    language: 'Français',
    confidence: 92,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    title: 'Présentation produit',
    text: 'Notre nouveau produit offre une solution innovante pour la reconnaissance vocale. Avec une précision de plus de 95 pour cent...',
    language: 'Français',
    confidence: 88,
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    title: 'Interview client',
    text: 'Nous avons eu une excellente conversation avec le client. Ils sont très satisfaits des résultats et veulent étendre le partenariat...',
    language: 'Français',
    confidence: 85,
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

let transcriplationIdCounter = 4;

// --- Transcription Service (Mock Local) ---
export const transcribeAudio = async (audioBlob) => {
  // Simulation d'un traitement
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Générer une transcription mock
  const mockTranscript =
    'Ceci est une transcription mock du fichier audio. La reconnaissance vocale fonctionne parfaitement!';

  return {
    text: mockTranscript,
    status: 'success',
    confidence: 87 + Math.random() * 10
  };
};

export const orchestrateTranscription = async (audioBlob) => {
  // Simulation d'une orchestration
  await new Promise(resolve => setTimeout(resolve, 500));

  return {
    workflow_id: `workflow-${Date.now()}`,
    status: 'orchestrated',
    message: 'La transcription a été planifiée.'
  };
};

export const getOrchestrationStatus = async (workflowId) => {
  // Simulation du polling
  await new Promise(resolve => setTimeout(resolve, 1000));

  return {
    status: 'completed',
    transcription:
      'Transcription complète via orchestration Temporal: Ceci est le résultat du workflow asynchrone.'
  };
};

// --- Dashboard Service (Mock Local) ---
export const dashboardService = {
  async getStats() {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
      total: mockTranscriptions.length,
      avgDuration: '2h 15min',
      accuracy: '87%'
    };
  }
};

// --- Transcription Service (Mock Local) ---
export const transcriptionService = {
  async getTranscriptions(params = {}) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return mockTranscriptions;
  },

  async getTranscription(id) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));

    const transcription = mockTranscriptions.find(t => t.id === parseInt(id));
    if (!transcription) {
      throw new Error('Transcription non trouvée');
    }
    return transcription;
  },

  async updateTranscription(id, data) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));

    const transcription = mockTranscriptions.find(t => t.id === parseInt(id));
    if (!transcription) {
      throw new Error('Transcription non trouvée');
    }

    // Mettre à jour les données
    Object.assign(transcription, data);
    return transcription;
  },

  async deleteTranscription(id) {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));

    const index = mockTranscriptions.findIndex(t => t.id === parseInt(id));
    if (index === -1) {
      throw new Error('Transcription non trouvée');
    }

    mockTranscriptions.splice(index, 1);
    return { success: true, message: 'Transcription supprimée' };
  },

  async exportTranscription(id, format = 'txt') {
    // Simulation d'un délai réseau
    await new Promise(resolve => setTimeout(resolve, 300));

    const transcription = mockTranscriptions.find(t => t.id === parseInt(id));
    if (!transcription) {
      throw new Error('Transcription non trouvée');
    }

    // Créer le contenu à exporter
    let content = '';
    if (format === 'txt') {
      content = `${transcription.title}\n\n${transcription.text}`;
    } else if (format === 'docx') {
      // Pour la démo, retourner du contenu simple (normalement ce serait un DOCX binaire)
      content = `${transcription.title}\n\n${transcription.text}`;
    }

    // Créer un blob et télécharger
    const blob = new Blob([content], {
      type: format === 'txt' ? 'text/plain' : 'application/octet-stream'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transcription.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return { success: true, message: 'Export réussi' };
  }
};
