import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

/**
 * Hook personnalisé pour accéder au contexte d'authentification
 * Simplifie l'utilisation du contexte dans les composants
 */
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default useAuth;
