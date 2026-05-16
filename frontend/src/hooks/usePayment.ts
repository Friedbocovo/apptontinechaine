import { useState, useCallback, useEffect } from 'react';
import { useBlockchain } from '../context/BlockchainContext';
import { ethers } from 'ethers';
import api from '../services/api';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

const ABI = [
  'function payContribution(uint256,string) payable',
  'function repayDebt() payable',
  'event CotisationPayee(uint256 indexed tontineId, uint256 tour, address indexed membre, uint256 montant)',
  'event CagnotteLibeeree(uint256 indexed tontineId, uint256 tour, address indexed beneficiaire, uint256 montant)',
];

export const usePayment = (tontineId?: string) => {
  const { signer, provider, connected } = useBlockchain();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [events, setEvents] = useState<any[]>([]);

  const getContract = () => {
    if (!signer) throw new Error('Wallet non connecté');
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  };

  // Écouter les events blockchain
  useEffect(() => {
    if (!provider || !tontineId) return;
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
    const filter = contract.filters.CotisationPayee();
    contract.on(filter, (tId, tour, membre, montant, event) => {
      setEvents(prev => [...prev, { type: 'CotisationPayee', tId, tour, membre, montant, txHash: event.transactionHash }]);
    });
    return () => { contract.removeAllListeners(); };
  }, [provider, tontineId]);

  // Simulation paiement MTN MoMo
  const simulerPaiementMTN = useCallback(async (tontineId: string, montant: number) => {
    setLoading(true); setError('');
    try {
      const { data: init } = await api.post('/paiements/initier', { tontineId, methode: 'mtn_momo' });
      // Simuler délai traitement MoMo (2s)
      await new Promise(r => setTimeout(r, 2000));
      // Confirmer le paiement
      let txHash: string | undefined;
      if (connected && signer) {
        const contract = getContract();
        const tx = await contract.payContribution(0, 'Paiement MTN MoMo', { value: ethers.parseEther('0.001') });
        const receipt = await tx.wait();
        txHash = receipt.hash;
      }
      const { data: confirmed } = await api.post('/paiements/confirmer', {
        referenceTransaction: init.referenceTransaction,
        txHash,
      });
      return confirmed;
    } catch (err: any) { setError(err.message); throw err; }
    finally { setLoading(false); }
  }, [signer, connected]);

  // Simulation paiement Moov Money
  const simulerPaiementMoov = useCallback(async (tontineId: string, montant: number) => {
    setLoading(true); setError('');
    try {
      const { data: init } = await api.post('/paiements/initier', { tontineId, methode: 'moov_money' });
      await new Promise(r => setTimeout(r, 2000));
      const { data: confirmed } = await api.post('/paiements/confirmer', {
        referenceTransaction: init.referenceTransaction,
      });
      return confirmed;
    } catch (err: any) { setError(err.message); throw err; }
    finally { setLoading(false); }
  }, []);

  const rembourserDette = useCallback(async (montant: number) => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/paiements/rembourser-dette', { montant });
      return data;
    } catch (err: any) { setError(err.message); throw err; }
    finally { setLoading(false); }
  }, []);

  return { simulerPaiementMTN, simulerPaiementMoov, rembourserDette, loading, error, events };
};
