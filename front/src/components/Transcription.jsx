import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { transcriptionService } from '../services/api';
import ConfirmModal from './ConfirmModal';

const Transcription = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transcription, setTranscription] = useState({ text: '', confidence: 0, title: '', language: 'Français' });
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  useEffect(() => {
    const fetchTranscription = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await transcriptionService.getTranscription(id);
        setTranscription(data);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchTranscription();
  }, [id]);

  const handleEdit = async () => {
    try {
      await transcriptionService.updateTranscription(id, { text: transcription.text });
      setSuccess('✅ Transcription mise à jour avec succès');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async () => {
    setDeleteModal(false);
    try {
      await transcriptionService.deleteTranscription(id);
      navigate('/history');
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleDeleteClick = () => {
    setDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setDeleteModal(false);
  };

  const handleExport = async (format = 'txt') => {
    try {
      await transcriptionService.exportTranscription(id, format);
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'export');
    }
  };

  if (loading) {
    return <div><h2 className="card-title">✎ Résultat de la transcription</h2><p>… Chargement...</p></div>;
  }

  return (
    <div>
      <h2 className="card-title">✎ Résultat de la transcription</h2>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">❌ {error}</div>}
      
      <ConfirmModal 
        isOpen={deleteModal}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cette transcription? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        isDangerous={true}
        onConfirm={handleDelete}
        onCancel={handleCancelDelete}
      />
      
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">{transcription.title}</h3>
            <p style={{color: '#999', fontSize: '12px', margin: '5px 0 0 0'}}>{transcription.language}</p>
          </div>
          <span className="btn" style={{background: '#e8f4f8', color: '#007bff'}}>
            Score de confiance: {transcription.confidence}%
          </span>
        </div>

        <div style={{marginBottom: '20px'}}>
          <label className="form-label">Texte transcrit</label>
          {isEditing ? (
            <textarea 
              className="form-control" 
              value={transcription.text} 
              onChange={(e) => setTranscription({...transcription, text: e.target.value})}
            />
          ) : (
            <div style={{background: '#f8f9fa', padding: '15px', borderRadius: '8px', minHeight: '200px', lineHeight: '1.6'}}>
              {transcription.text}
            </div>
          )}
        </div>

        <div style={{display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap'}}>
          {!isEditing ? (
            <>
              <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                ✎ Corriger
              </button>
              <button className="btn btn-secondary" onClick={() => handleExport('txt')}>
                ↓ Exporter TXT
              </button>
              <button className="btn btn-secondary" onClick={() => handleExport('docx')}>
                ▤ Exporter DOCX
              </button>
              <button className="btn btn-danger" onClick={handleDeleteClick}>
                ✕ Supprimer
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-success" onClick={handleEdit}>
                ✔ Enregistrer
              </button>
              <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                ✕ Annuler
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transcription;