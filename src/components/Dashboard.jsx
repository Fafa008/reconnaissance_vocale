import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService, transcriptionService } from '../services/api';

const Dashboard = () => {
  const [transcriptions, setTranscriptions] = useState([]);
  const [stats, setStats] = useState({ total: 0, avgDuration: '0 h', accuracy: '0%' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');

      try {
        // Récupérer les statistiques
        const statsData = await dashboardService.getStats();
        setStats(statsData);

        // Récupérer les transcriptions récentes
        const transcriptionsData = await transcriptionService.getTranscriptions({ limit: 5 });
        setTranscriptions(Array.isArray(transcriptionsData) ? transcriptionsData : transcriptionsData.data || []);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement du tableau de bord');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div><h2 className="card-title">Tableau de bord</h2><p>… Chargement...</p></div>;
  }

  return (
    <div>
      <h2 className="card-title">Tableau de bord</h2>
      
      {error && <div className="alert alert-error">❌ {error}</div>}
      
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Transcriptions totales</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Durée moyenne</div>
          <div className="stat-value">{stats.avgDuration || '0 h'}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Précision moyenne</div>
          <div className="stat-value">{stats.accuracy || '0%'}</div>
        </div>
      </div>

      {/* Recent Transcriptions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Transcriptions récentes</h3>
          <Link to="/upload" className="btn btn-primary" style={{ textDecoration: 'none' }}>+ Nouveau</Link>
        </div>
        {transcriptions.length > 0 ? (
          <ul className="list">
            {transcriptions.map(t => (
              <li key={t.id} className="list-item">
                <div>
                  <Link to={`/transcription/${t.id}`} style={{textDecoration: 'none', color: '#007bff'}}>{t.title || `Transcription ${t.id}`}</Link>
                  <p style={{fontSize: '12px', color: '#999', margin: '5px 0 0 0'}}>{new Date(t.date).toLocaleDateString('fr-FR')}</p>
                </div>
                <span style={{background: '#e8f4f8', padding: '4px 8px', borderRadius: '4px'}}>{t.confidence || 0}%</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucune transcription pour le moment. <Link to="/upload" style={{textDecoration: 'none', color: '#007bff'}}>Commencez maintenant</Link></p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;