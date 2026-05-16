import { useState, useCallback } from 'react';
import { useBlockchain } from '../context/BlockchainContext';
import { ethers } from 'ethers';
import api from '../services/api';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

// ABI minimal pour les fonctions utilisées
const ABI = [
  'function createTontine(string,uint256,uint8,uint256,uint256,bool,bool,tuple(uint256,uint8,uint256)[],string) payable returns (uint256)',
  'function joinTontineByCode(string,string,string)',
  'function getTontinePreview(string) view returns (uint256,string,uint256,uint8,uint256,uint256,uint8)',
  'function startTontine(uint256)',
  'event TontineCreee(uint256 indexed id, string nom, address indexed organisateur)',
];

export const useTontine = () => {
  const { signer, connected } = useBlockchain();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getContract = () => {
    if (!signer) throw new Error('Wallet non connecté');
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  };

  const creerTontine = useCallback(async (data: any) => {
    setLoading(true); setError('');
    try {
      // 1. Créer via API backend (génère le code, sauvegarde en BDD)
      const { data: result } = await api.post('/tontines', data);
      // 2. Déployer sur blockchain si wallet connecté
      if (connected && signer) {
        const contract = getContract();
        const fraisCreation = ethers.parseEther('0.001');
        const tx = await contract.createTontine(
          data.nom, data.montantCotisation, data.frequence === 'hebdomadaire' ? 0 : 1,
          data.nombreMaxMembres, Math.floor(new Date(data.dateDebut).getTime() / 1000),
          data.ordreAleatoire, data.organisateurParticipe,
          data.reglesPenalites.map((r: any) => [r.delaiJours, r.sanction === 'avertissement' ? 0 : r.sanction === 'augmentation' ? 1 : 2, r.montantAugmentation || 0]),
          result.codeInvitation,
          { value: fraisCreation }
        );
        const receipt = await tx.wait();
        // Mettre à jour le contractAddress en BDD
        await api.put(`/tontines/${result.tontine._id}/contract`, {
          contractAddress: CONTRACT_ADDRESS,
          txHash: receipt.hash,
        });
      }
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally { setLoading(false); }
  }, [signer, connected]);

  const getApercu = useCallback(async (code: string) => {
    const { data } = await api.get(`/tontines/apercu/${code}`);
    return data;
  }, []);

  const rejoindre = useCallback(async (code: string) => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/tontines/rejoindre', { code });
      return data;
    } catch (err: any) { setError(err.message); throw err; }
    finally { setLoading(false); }
  }, []);

  return { creerTontine, getApercu, rejoindre, loading, error };
};
