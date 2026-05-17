// src/components/AudioRecorder.jsx
import React, { useState, useRef } from 'react';
import { transcribeAudio, orchestrateTranscription, getOrchestrationStatus } from '../services/api';

const AudioRecorder = () => {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);
  const [useOrchestration, setUseOrchestration] = useState(false); // true = asynchrone, false = synchrone
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  // Démarrer l'enregistrement
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        window.tempAudioBlob = blob; // stockage pour l'envoi
        chunksRef.current = [];
      };
      mediaRecorderRef.current.start();
      setRecording(true);
    } catch (err) {
      console.error("Erreur d'accès au microphone :", err);
      alert("Impossible d'accéder au microphone. Vérifiez les permissions.");
    }
  };

  // Arrêter l'enregistrement
  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  // Transcription synchrone (appel direct via WSO2)
  const handleSyncTranscribe = async () => {
    if (!window.tempAudioBlob) return;
    setLoading(true);
    setTranscription('');
    try {
      const result = await transcribeAudio(window.tempAudioBlob);
      setTranscription(result.text || "Transcription terminée (aucun texte retourné)");
    } catch (error) {
      console.error("Erreur transcription synchrone :", error);
      setTranscription(`Erreur : ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Transcription asynchrone (orchestration)
  const handleAsyncOrchestrate = async () => {
    if (!window.tempAudioBlob) return;
    setLoading(true);
    setTranscription('');
    try {
      const { workflow_id, status } = await orchestrateTranscription(window.tempAudioBlob);
      if (status !== "orchestrated") {
        throw new Error("Le workflow n'a pas pu être démarré");
      }
      setTranscription(`Workflow démarré (ID: ${workflow_id}). En attente du résultat...`);

      // Polling toutes les 2 secondes
      const interval = setInterval(async () => {
        try {
          const statusData = await getOrchestrationStatus(workflow_id);
          if (statusData.status === "completed") {
            setTranscription(statusData.transcription);
            setLoading(false);
            clearInterval(interval);
          } else if (statusData.status === "failed") {
            setTranscription("La transcription asynchrone a échoué.");
            setLoading(false);
            clearInterval(interval);
          }
        } catch (pollError) {
          console.error("Erreur lors du polling :", pollError);
          setTranscription("Erreur lors de la récupération du statut.");
          setLoading(false);
          clearInterval(interval);
        }
      }, 2000);
    } catch (error) {
      console.error("Erreur orchestration :", error);
      setTranscription(`Erreur : ${error.response?.data?.detail || error.message}`);
      setLoading(false);
    }
  };

  // Choix du mode (synchrone ou asynchrone) et appel
  const handleTranscribe = () => {
    if (useOrchestration) {
      handleAsyncOrchestrate();
    } else {
      handleSyncTranscribe();
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h2>• Reconnaissance vocale (via WSO2)</h2>
      <div>
        <button onClick={startRecording} disabled={recording}>
          ▶ Enregistrer
        </button>
        <button onClick={stopRecording} disabled={!recording}>
          ◼ Arrêter
        </button>
      </div>
      {audioURL && (
        <div style={{ marginTop: '1rem' }}>
          <audio controls src={audioURL} style={{ width: '100%', maxWidth: '300px' }} />
          <div style={{ marginTop: '1rem' }}>
            <label>
              <input
                type="checkbox"
                checked={useOrchestration}
                onChange={(e) => setUseOrchestration(e.target.checked)}
              />
              Utiliser le mode asynchrone (orchestration Temporal)
            </label>
          </div>
          <button
            onClick={handleTranscribe}
            disabled={loading}
            style={{ marginTop: '1rem' }}
          >
            {loading ? 'Traitement en cours...' : '▶ Transcrire'}
          </button>
        </div>
      )}
      {transcription && (
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <h3>Résultat de la transcription :</h3>
          <p style={{ whiteSpace: 'pre-wrap' }}>{transcription}</p>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;