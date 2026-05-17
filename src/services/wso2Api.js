// src/services/wso2Api.js
import axios from 'axios';

const WSO2_API_BASE_URL = process.env.REACT_APP_WSO2_API_BASE_URL || 'https://localhost:8243/Speech_recognition_deep_learning/1.0.0';
const WSO2_TOKEN_URL = process.env.REACT_APP_WSO2_TOKEN_URL || 'https://localhost:9443/oauth2/token';
const CONSUMER_KEY = process.env.REACT_APP_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.REACT_APP_CONSUMER_SECRET;

let accessToken = null;
let tokenExpiry = 0;

// Fonction pour obtenir un nouveau token
const fetchNewToken = async () => {
  console.log('[WSO2] 🔑 Demande de nouveau token');
  try {
    const credentials = btoa(`${CONSUMER_KEY}:${CONSUMER_SECRET}`);
    const response = await axios.post(
      WSO2_TOKEN_URL,
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );
    const { access_token, expires_in } = response.data;
    accessToken = access_token;
    tokenExpiry = Date.now() + (expires_in - 60) * 1000;
    console.log('[WSO2] ✅ Token obtenu (expire dans', expires_in, 's)');
    return accessToken;
  } catch (error) {
    console.error('[WSO2] ❌ Erreur récupération token', error);
    throw error;
  }
};

// Récupère un token valide (en cache ou nouveau)
const getValidToken = async () => {
  if (!accessToken || Date.now() > tokenExpiry) {
    return await fetchNewToken();
  }
  return accessToken;
};

// Client Axios pour l'API WSO2
const wso2Client = axios.create({
  baseURL: WSO2_API_BASE_URL,
  timeout: 120000
});

// Intercepteur pour ajouter le token dynamique
wso2Client.interceptors.request.use(async (config) => {
  const token = await getValidToken();
  config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

// Fonctions exportées
export const transcribeAudio = async (audioBlob) => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.wav');
  const response = await wso2Client.post('/transcribe', formData);
  return response.data;
};

export const orchestrateTranscription = async (audioBlob) => {
  const formData = new FormData();
  formData.append('file', audioBlob);
  const response = await wso2Client.post('/orchestrate', formData);
  return response.data;
};

export const getOrchestrationStatus = async (workflowId) => {
  const response = await wso2Client.get(`/orchestrate/status/${workflowId}`);
  return response.data;
};