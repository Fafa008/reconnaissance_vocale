import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { transcriptionService } from '../services/api';
import ConfirmModal from './ConfirmModal';

const History = () => {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await transcriptionService.getTranscriptions();
        setHistory(Array.isArray(data) ? data : data.data || []);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement de l\'historique');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDeleteClick = (id) => {
    setDeleteModal({ isOpen: true, id });
  };

  const handleConfirmDelete = async () => {
    try {
      await transcriptionService.deleteTranscription(deleteModal.id);
      setHistory(history.filter(h => h.id !== deleteModal.id));
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
      setDeleteModal({ isOpen: false, id: null });
    }
  };

  const handleCancelDelete = () => {
    setDeleteModal({ isOpen: false, id: null });
  };

  const filteredHistory = history.filter(h => 
    (h.title || `Transcription ${h.id}`).toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) {
    return <div><h2 className="card-title">▦ Historique des transcriptions</h2><p>… Chargement...</p></div>;
  }

  return (
    <div>
      <h2 className="card-title">▦ Historique des transcriptions</h2>
      
      {error && <div className="alert alert-error">❌ {error}</div>}
      
      <ConfirmModal 
        isOpen={deleteModal.isOpen}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cette transcription? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        isDangerous={true}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Toutes les transcriptions</h3>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Rechercher..." 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{maxWidth: '300px'}}
          />
        </div>

        {filteredHistory.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Langue</th>
                <th>Date</th>
                <th>Confiance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map(h => (
                <tr key={h.id}>
                  <td><strong>{h.title || `Transcription ${h.id}`}</strong></td>
                  <td>{h.language || 'Français'}</td>
                  <td>{h.date ? new Date(h.date).toLocaleDateString('fr-FR') : 'N/A'}</td>
                  <td><span style={{background: '#d4edda', color: '#155724', padding: '4px 8px', borderRadius: '4px'}}>{h.confidence || '0'}%</span></td>
                  <td>
                    <Link to={`/transcription/${h.id}`} className="btn btn-primary" style={{padding: '6px 12px', marginRight: '10px', textDecoration: 'none'}}>
                      Voir
                    </Link>
                    <button 
                      className="btn btn-danger" 
                      style={{padding: '6px 12px'}}
                      onClick={() => handleDeleteClick(h.id)}
                    >
                      ✕ Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Aucune transcription trouvée.</p>
        )}
      </div>
    </div>
  );
};

export default History;