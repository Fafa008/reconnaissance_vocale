// src/components/UploadAudio.jsx
import React, { useState, useRef } from 'react';
import { transcribeAudio } from '../services/wso2Api';
import './UploadAudio.css';

const UploadAudio = () => {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [importedFile, setImportedFile] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileInfo, setFileInfo] = useState(null); // pour afficher le nom du fichier
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  // --- Enregistrement micro ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        setImportedFile(blob);
        setFileInfo({ name: 'enregistrement.webm', size: blob.size, type: blob.type });
        setTranscription('');
        chunksRef.current = [];
      };
      mediaRecorderRef.current.start();
      setRecording(true);
    } catch (err) {
      console.error(err);
      alert("Impossible d'accéder au microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  // --- Import de fichier depuis le disque ---
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioURL(url);
      setImportedFile(file);
      setFileInfo({ name: file.name, size: file.size, type: file.type });
      setTranscription('');
    }
  };

  // --- Suppression du fichier sélectionné ---
  const clearFile = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL); // libère la mémoire
    }
    setAudioURL(null);
    setImportedFile(null);
    setFileInfo(null);
    setTranscription('');
    // Réinitialiser le champ input file (optionnel)
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  // --- Transcription via WSO2 ---
  const handleTranscribe = async () => {
    if (!importedFile) return;
    setLoading(true);
    setTranscription('');
    try {
      const result = await transcribeAudio(importedFile);
      setTranscription(result.text || "Aucune transcription reçue.");
    } catch (error) {
      console.error(error);
      setTranscription(`Erreur : ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-audio-container">
      <h2>Reconnaissance vocale</h2>

      {/* Zone d'enregistrement */}
      <div className="recorder-section">
        <h3>Enregistrement micro</h3>
        <button onClick={startRecording} disabled={recording}>▶ Démarrer</button>
        <button onClick={stopRecording} disabled={!recording}>◼ Arrêter</button>
      </div>

      {/* Zone d'import fichier */}
      <div className="import-section">
        <h3>Ou importer un fichier audio</h3>
        <label htmlFor="file-upload" className="file-upload-button">
          ⬆ Choisir un fichier audio
        </label>
        <input
          type="file"
          id="file-upload"
          accept="audio/*"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
      </div>

      {/* Aperçu et gestion du fichier sélectionné */}
      {audioURL && fileInfo && (
        <div className="file-preview">
          <h3>Fichier sélectionné :</h3>
          <p>{fileInfo.name} ({(fileInfo.size / 1024).toFixed(1)} Ko)</p>
          <audio controls src={audioURL} style={{ width: '100%' }} />
          <div className="actions">
            <button onClick={handleTranscribe} disabled={loading}>
              {loading ? 'Transcription en cours...' : '▶ Transcrire'}
            </button>
            <button onClick={clearFile} className="btn-delete">
              ✕ Supprimer
            </button>
          </div>
        </div>
      )}

      {/* Résultat */}
      {transcription && (
        <div className="transcription-result">
          <h3>Résultat :</h3>
          <p>{transcription}</p>
        </div>
      )}
    </div>
  );
};

export default UploadAudio;