import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

const DOC_TYPES = [
  { value: 'cni', label: 'Carte Nationale d\'Identité (CNI)' },
  { value: 'cip', label: 'Carte d\'Identité Professionnelle (CIP)' },
  { value: 'cni_biometrique', label: 'CNI Biométrique' },
  { value: 'passeport', label: 'Passeport' },
];

const ResoumettrKYC: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [typeDocument, setTypeDocument] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [selfieData, setSelfieData] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const docRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stream && cameraActive && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream, cameraActive]);

  useEffect(() => { return () => stopCamera(); }, []);

  const openCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(s);
      setCameraActive(true);
      setFaceDetected(false);
      setTimeout(() => setFaceDetected(true), 2000);
    } catch { setError('Impossible d\'accéder à la caméra'); }
  };

  const stopCamera = () => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false); setFaceDetected(false); setCountdown(null);
  };

  const startCapture = () => {
    let c = 3; setCountdown(c);
    const interval = setInterval(() => {
      c--;
      if (c <= 0) { clearInterval(interval); setCountdown(null); capture(); }
      else setCountdown(c);
    }, 1000);
  };

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.translate(canvas.width, 0); ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    setSelfieData(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  const compressImage = (dataUrl: string, maxWidth: number, quality: number): Promise<string> =>
    new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
        canvas.width = img.width * ratio; canvas.height = img.height * ratio;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    });

  const handleSubmit = async () => {
    if (!typeDocument || !docFile || !selfieData) { setError('Veuillez compléter toutes les étapes'); return; }
    setLoading(true); setError('');
    try {
      const compressed = await compressImage(selfieData, 800, 0.7);
      const blob = await (await fetch(compressed)).blob();
      const selfieFile = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
      const formData = new FormData();
      formData.append('typeDocument', typeDocument);
      formData.append('document', docFile);
      formData.append('selfie', selfieFile);
      await api.post('/kyc/soumettre', formData);
      await refreshUser();
      // Rediriger vers le dashboard selon le rôle
      const role = user?.role;
      window.location.href = role === 'organisateur' ? '/organisateur' : '/membre';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col p-6">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start">← Retour</button>
      <div className="max-w-sm w-full mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Nouvelle vérification d'identité</h1>
          <p className="text-gray-500 mt-1 text-sm">Soumettez vos documents pour re-vérification</p>
        </div>

        {/* Type de document */}
        <div className="mb-5">
          <h2 className="font-semibold text-gray-800 mb-3">A. Type de document</h2>
          <div className="space-y-2">
            {DOC_TYPES.map(dt => (
              <button key={dt.value} type="button" onClick={() => setTypeDocument(dt.value)}
                className={['w-full text-left px-4 py-3 rounded-xl border-2 text-sm transition-all',
                  typeDocument === dt.value ? 'border-primary bg-primary/5 text-primary font-medium' : 'border-gray-200 bg-white text-gray-700',
                ].join(' ')}>
                {dt.label}
              </button>
            ))}
          </div>
          {typeDocument && (
            <div className="mt-4">
              <div onClick={() => docRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center cursor-pointer hover:border-primary transition-colors">
                {docFile ? (
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <span className="text-xl">✅</span>
                    <span className="text-sm font-medium truncate max-w-[200px]">{docFile.name}</span>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Cliquez pour uploader<br /><span className="text-xs text-gray-400">JPG, PNG, PDF — max 5MB</span></p>
                )}
              </div>
              <input ref={docRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden" onChange={e => setDocFile(e.target.files?.[0] || null)} />
            </div>
          )}
        </div>

        {/* Selfie */}
        <div className="mb-6">
          <h2 className="font-semibold text-gray-800 mb-3">B. Selfie avec le document</h2>
          {!cameraActive && !selfieData && (
            <button type="button" onClick={openCamera}
              className="w-full py-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary hover:text-primary transition-colors text-sm">
              📷 Ouvrir la caméra
            </button>
          )}
          {cameraActive && (
            <div className="relative rounded-2xl overflow-hidden bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="w-full" style={{ transform: 'scaleX(-1)' }} />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className={['w-40 h-52 rounded-full border-4 transition-colors duration-500',
                  faceDetected ? 'border-green-400' : 'border-white/60'].join(' ')} />
              </div>
              {faceDetected && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs px-3 py-1 rounded-full whitespace-nowrap">
                  ✓ Visage détecté
                </div>
              )}
              {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <span className="text-white text-6xl font-black">{countdown}</span>
                </div>
              )}
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3 px-4">
                <button type="button" onClick={stopCamera} className="px-4 py-2 bg-white/20 text-white rounded-xl text-sm">Annuler</button>
                {faceDetected && countdown === null && (
                  <button type="button" onClick={startCapture} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium">Capturer</button>
                )}
              </div>
            </div>
          )}
          {selfieData && (
            <div className="flex flex-col items-center gap-3">
              <img src={selfieData} alt="Selfie" className="w-32 h-32 rounded-full object-cover border-4 border-green-400" />
              <button type="button" onClick={() => { setSelfieData(null); openCamera(); }} className="text-sm text-primary">Reprendre</button>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
        {error && <p className="text-sm text-danger mb-4">{error}</p>}
        <Button fullWidth size="lg" loading={loading} onClick={handleSubmit}
          disabled={!typeDocument || !docFile || !selfieData}>
          {loading ? 'Envoi en cours...' : 'Soumettre'}
        </Button>
      </div>
    </div>
  );
};

export default ResoumettrKYC;
