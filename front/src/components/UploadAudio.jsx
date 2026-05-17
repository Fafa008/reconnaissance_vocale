import React, { useState, useRef } from 'react';
import { transcribeAudio } from '../services/wso2Api';
import audioBufferToWav from 'audiobuffer-to-wav';
import './UploadAudio.css';

const UploadAudio = () => {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [importedFile, setImportedFile] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  // Conversion générique : arrayBuffer → Blob WAV (mono, 16 kHz)
  const convertToWav = async (arrayBuffer) => {
    // Décoder l'audio original
    const audioContext = new AudioContext();
    let audioBuffer;
    try {
      audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    } catch (err) {
      throw new Error('Format audio non supporté');
    }

    // Paramètres cibles
    const targetSampleRate = 16000;
    const targetChannels = 1;

    // Calcul de la durée en secondes et du nombre d'échantillons cible
    const duration = audioBuffer.duration;
    const targetLength = Math.ceil(duration * targetSampleRate);

    // Créer un OfflineAudioContext pour effectuer le resampling et la conversion mono
    const offlineContext = new OfflineAudioContext(targetChannels, targetLength, targetSampleRate);
    const source = offlineContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineContext.destination);
    source.start();

    // Rendu du buffer converti
    const renderedBuffer = await offlineContext.startRendering();
    // Convertir en WAV
    const wavArrayBuffer = audioBufferToWav(renderedBuffer);
    return new Blob([wavArrayBuffer], { type: 'audio/wav' });
  };

  // --- Enregistrement micro ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = async () => {
        const webmBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const arrayBuffer = await webmBlob.arrayBuffer();
        try {
          const wavBlob = await convertToWav(arrayBuffer);
          const url = URL.createObjectURL(wavBlob);
          setAudioURL(url);
          setImportedFile(wavBlob);
          setFileInfo({ name: 'enregistrement.wav', size: wavBlob.size, type: 'audio/wav' });
          setTranscription('');
        } catch (err) {
          console.error(err);
          alert("Conversion de l'enregistrement impossible.");
        }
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
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const arrayBuffer = await file.arrayBuffer();
    try {
      // On convertit systématiquement en WAV (même si le fichier est déjà WAV)
      const wavBlob = await convertToWav(arrayBuffer);
      const url = URL.createObjectURL(wavBlob);
      setAudioURL(url);
      setImportedFile(wavBlob);
      // On garde le nom original mais avec extension .wav
      const newName = file.name.replace(/\.[^/.]+$/, '.wav');
      setFileInfo({ name: newName, size: wavBlob.size, type: 'audio/wav' });
      setTranscription('');
    } catch (err) {
      console.error(err);
      alert("Ce fichier audio n'a pas pu être converti en WAV.");
    }
  };

  const clearFile = () => {
    if (audioURL) URL.revokeObjectURL(audioURL);
    setAudioURL(null);
    setImportedFile(null);
    setFileInfo(null);
    setTranscription('');
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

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

      <div className="recorder-section">
        <h3>Enregistrement micro</h3>
        <button onClick={startRecording} disabled={recording}>▶ Démarrer</button>
        <button onClick={stopRecording} disabled={!recording}>◼ Arrêter</button>
      </div>

      <div className="import-section">
        <h3>Ou importer un fichier audio</h3>
        <label htmlFor="file-upload" className="file-upload-button">⬆ Choisir un fichier audio</label>
        <input type="file" id="file-upload" accept="audio/*" onChange={handleFileUpload} style={{ display: 'none' }} />
      </div>

      {audioURL && fileInfo && (
        <div className="file-preview">
          <h3>Fichier sélectionné :</h3>
          <p>{fileInfo.name} ({(fileInfo.size / 1024).toFixed(1)} Ko)</p>
          <audio controls src={audioURL} style={{ width: '100%' }} />
          <div className="actions">
            <button onClick={handleTranscribe} disabled={loading}>
              {loading ? 'Transcription en cours...' : '▶ Transcrire'}
            </button>
            <button onClick={clearFile} className="btn-delete">✕ Supprimer</button>
          </div>
        </div>
      )}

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