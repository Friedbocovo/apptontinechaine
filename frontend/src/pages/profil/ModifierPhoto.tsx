import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ModifierPhoto: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const handleSave = async () => {
    if (!file) return;
    setLoading(true); setError('');
    try {
      const formData = new FormData();
      formData.append('photo', file);
      await api.put('/kyc/photo-profil', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      navigate('/profil');
    } catch (err: any) { setError(err.response?.data?.message || 'Erreur'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-cream p-6">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">← Retour</button>
      <div className="max-w-sm mx-auto text-center space-y-6">
        <h1 className="text-xl font-bold text-gray-900">Modifier la photo</h1>
        <div className="flex justify-center">
          {preview ? (
            <img src={preview} alt="Preview" className="w-32 h-32 rounded-full object-cover" />
          ) : (
            <Avatar nom={user?.nom} prenom={user?.prenom} src={user?.photoProfil} size="xl" />
          )}
        </div>
        <Button variant="outline" onClick={() => inputRef.current?.click()}>Choisir une photo</Button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        {error && <p className="text-sm text-danger">{error}</p>}
        {file && <Button fullWidth loading={loading} onClick={handleSave}>Enregistrer</Button>}
      </div>
    </div>
  );
};
export default ModifierPhoto;
