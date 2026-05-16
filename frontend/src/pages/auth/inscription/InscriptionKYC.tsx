import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';

const DOC_TYPES = [
  { value: 'cni', label: 'Carte Nationale d\'Identité (CNI)' },
  { value: 'cip', label: 'Carte d\'Identité Professionnelle (CIP)' },
  { value: 'cni_biometrique', label: 'CNI Biométrique' },
  { value: 'passeport', label: 'Passeport' },
];

const InscriptionKYC: React.FC = () => {
  const navigate = useNavigate();
  const role = JSON.parse(sessionStorage.getItem('inscription_data') || '{}').role || 'membre';
  const steps = role === 'organisateur' ? 5 : 4;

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

  // Attacher le stream APRÈS que la vidéo soit dans le DOM
  useEffect(() => {
    if (stream && cameraActive && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream, cameraActive]);

  // Cleanup caméra au démontage
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const openCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(s);
      setCameraActive(true);
      setFaceDetected(false);
      // Simuler détection visage après 2s
      setTimeout(() => setFaceDetected(true), 2000);
    } catch {
      setError('Impossible d\'accéder à la caméra');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      setStream(null);
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setFaceDetected(false);
    setCountdown(null);
  };

  const startCapture = () => {
    let c = 3;
    setCountdown(c);
    const interval = setInterval(() => {
      c--;
      if (c <= 0) {
        clearInterval(interval);
        setCountdown(null);
        capture();
      } else {
        setCountdown(c);
      }
    }, 1000);
  };

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    // Corriger le miroir
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setSelfieData(dataUrl);
    stopCamera();
  };

  const retake = () => {
    setSelfieData(null);
    openCamera();
  };

  const handleSubmit = async () => {
    if (!typeDocument || !docFile || !selfieData) {
      setError('Veuillez compléter toutes les étapes');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // Compresser le selfie avant envoi
      const compressedSelfie = await compressImage(selfieData, 800, 0.7);
      const res = await fetch(compressedSelfie);
      const blob = await res.blob();
      const selfieFile = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });

      const formData = new FormData();
      formData.append('typeDocument', typeDocument);
      formData.append('document', docFile);
      formData.append('selfie', selfieFile);
      await api.post('/kyc/soumettre', formData);

      if (role === 'organisateur') {
        window.location.href = '/inscription/entreprise';
      } else {
        window.location.href = '/membre';
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setLoading(false);
    }
  };

  // Compresser une image base64
  const compressImage = (dataUrl: string, maxWidth: number, quality: number): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    });
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">Vérification d'identité</h2>
        <p className="text-white/70 text-center max-w-xs">Uploadez votre document d'identité et prenez un selfie pour valider votre compte.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col p-6 lg:items-center lg:justify-center lg:overflow-y-auto">
        <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start lg:hidden">← Retour</button>
        <div className="w-full max-w-sm lg:max-w-lg">
          <div className="mb-6">
            <div className="flex gap-1 mb-4">
              {Array.from({ length: steps }, (_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i <= 3 ? 'bg-primary' : 'bg-gray-200'}`} />
              ))}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Vérification d'identité</h1>
            <p className="text-gray-500 mt-1">Étape 4 sur {steps}</p>
          </div>

          {/* Sur desktop : 2 colonnes */}
          <div className="lg:grid lg:grid-cols-2 lg:gap-6">
            {/* SOUS-ÉTAPE A : Document */}
            <div className="mb-6 lg:mb-0">
              <h2 className="font-semibold text-gray-800 mb-3">A. Type de document</h2>
              <div className="space-y-2">
                {DOC_TYPES.map(dt => (
                  <button
                    key={dt.value}
                    type="button"
                    onClick={() => setTypeDocument(dt.value)}
                    className={[
                      'w-full text-left px-4 py-3 rounded-xl border-2 text-sm transition-all',
                      typeDocument === dt.value
                        ? 'border-primary bg-primary/5 text-primary font-medium'
                        : 'border-gray-200 bg-white text-gray-700',
                    ].join(' ')}
                  >
                    {dt.label}
                  </button>
                ))}
              </div>

              {typeDocument && (
                <div className="mt-4">
                  <div
                    onClick={() => docRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center cursor-pointer hover:border-primary transition-colors"
                  >
                    {docFile ? (
                      <div className="flex items-center justify-center gap-2 text-primary">
                        <span className="text-xl">✅</span>
                        <span className="text-sm font-medium truncate max-w-[200px]">{docFile.name}</span>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Cliquez pour uploader<br /><span className="text-xs text-gray-400">JPG, PNG, PDF — max 5MB</span></p>
                    )}
                  </div>
                  <input
                    ref={docRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={e => setDocFile(e.target.files?.[0] || null)}
                  />
                </div>
              )}
            </div>

            {/* SOUS-ÉTAPE B : Selfie */}
            <div className="mb-6 lg:mb-0">
              <h2 className="font-semibold text-gray-800 mb-3">B. Selfie avec le document</h2>

              {!cameraActive && !selfieData && (
                <button
                  type="button"
                  onClick={openCamera}
                  className="w-full py-8 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary hover:text-primary transition-colors text-sm"
                >
                  📷 Ouvrir la caméra
                </button>
              )}

              {cameraActive && (
                <div className="relative rounded-2xl overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full"
                    style={{ transform: 'scaleX(-1)' }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className={[
                      'w-40 h-52 rounded-full border-4 transition-colors duration-500',
                      faceDetected ? 'border-green-400' : 'border-white/60',
                    ].join(' ')} />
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
                    <button type="button" onClick={stopCamera} className="px-4 py-2 bg-white/20 text-white rounded-xl text-sm">
                      Annuler
                    </button>
                    {faceDetected && countdown === null && (
                      <button type="button" onClick={startCapture} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium">
                        Capturer
                      </button>
                    )}
                  </div>
                </div>
              )}

              {selfieData && (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={selfieData}
                    alt="Selfie"
                    className="w-32 h-32 rounded-full object-cover border-4 border-green-400"
                  />
                  <button type="button" onClick={retake} className="text-sm text-primary">
                    Reprendre
                  </button>
                </div>
              )}
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {error && <p className="text-sm text-danger mb-4 mt-4">{error}</p>}

          <Button
            fullWidth
            size="lg"
            loading={loading}
            onClick={handleSubmit}
            disabled={!typeDocument || !docFile || !selfieData}
            className="mt-4"
          >
            {loading ? 'Envoi en cours...' : 'Soumettre'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InscriptionKYC;