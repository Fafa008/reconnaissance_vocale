import React, { useEffect, useState } from 'react';
import { mockAPI } from '../mockData';
import ConfirmModal from './ConfirmModal';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: null });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersData = await mockAPI.getUsers();
        const statsData = await mockAPI.getStats();
        setUsers(usersData);
        setStats(statsData);
      } catch (error) {
        alert('Erreur lors du chargement des données admin');
      }
    };
    fetchData();
  }, []);

  const handleDeleteClick = (userId) => {
    setDeleteModal({ isOpen: true, userId });
  };

  const handleConfirmDelete = () => {
    setUsers(users.filter(u => u.id !== deleteModal.userId));
    setDeleteModal({ isOpen: false, userId: null });
  };

  const handleCancelDelete = () => {
    setDeleteModal({ isOpen: false, userId: null });
  };

  return (
    <div>
      <h2 className="card-title">⚙ Administration</h2>

      <ConfirmModal 
        isOpen={deleteModal.isOpen}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cet utilisateur? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        isDangerous={true}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      <div className="stats-grid">
        <div className="stat-card orange">
          <div className="stat-label">Utilisateurs total</div>
          <div className="stat-value">{users.length}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Transcriptions traitées</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Utilisateurs actifs</div>
          <div className="stat-value">{stats.activeUsers}</div>
        </div>
      </div>

      <div className="card">
        <h3>Gestion des utilisateurs</h3>
        {users.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.email}</td>
                  <td><span style={{background: '#d4edda', color: '#155724', padding: '4px 8px', borderRadius: '4px'}}>Actif</span></td>
                  <td>
                    <button className="btn btn-secondary" style={{padding: '6px 12px'}}>✎ Éditer</button>
                    <button className="btn btn-danger" style={{padding: '6px 12px', marginLeft: '5px'}} onClick={() => handleDeleteClick(u.id)}>✕ Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Aucun utilisateur trouvé.</p>
        )}
      </div>
    </div>
  );
};

export default Admin;