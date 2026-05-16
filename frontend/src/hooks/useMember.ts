import { useState, useCallback } from 'react';
import { useBlockchain } from '../context/BlockchainContext';
import { ethers } from 'ethers';
import api from '../services/api';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
const ABI = [
  'function getMembre(uint256,address) view returns (tuple(address,string,string,uint256,uint8,bool,uint256,uint256,uint256,uint256))',
  'function blacklisted(address) view returns (bool)',
  'function dettes(address) view returns (uint256)',
];

export const useMember = () => {
  const { signer, provider, address } = useBlockchain();
  const [loading, setLoading] = useState(false);

  const getMembreOnChain = useCallback(async (tontineId: number) => {
    if (!provider || !address) return null;
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
    return contract.getMembre(tontineId, address);
  }, [provider, address]);

  const isBlacklisted = useCallback(async (addr?: string) => {
    if (!provider) return false;
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
    return contract.blacklisted(addr || address);
  }, [provider, address]);

  const getDette = useCallback(async (addr?: string) => {
    if (!provider) return 0n;
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
    return contract.dettes(addr || address);
  }, [provider, address]);

  const updateWallet = useCallback(async () => {
    if (!address) return;
    await api.put('/user/wallet', { walletAddress: address });
  }, [address]);

  return { getMembreOnChain, isBlacklisted, getDette, updateWallet, loading };
};
