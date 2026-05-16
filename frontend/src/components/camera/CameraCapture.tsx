import React, { useRef, useEffect, useState } from 'react';
import Button from '../ui/Button';

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        if (!mounted) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          // Simuler détection visage après 2s
          setTimeout(() => { if (mounted) startCountdown(); }, 2000);
        }
      } catch {
        setError('Impossible d\'accéder à la caméra');
      }
    };
    startCamera();
    return () => {
      mounted = false;
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const startCountdown = () => {
    setDetecting(true);
    let count = 3;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        setCountdown(null);
        capturePhoto();
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCaptured(dataUrl);
    streamRef.current?.getTracks().forEach(t => t.stop());
  };

  const retry = () => {
    setCaptured(null);
    setDetecting(false);
    setCountdown(null);
    // Redémarrer la caméra
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(stream => {
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setTimeout(startCountdown, 2000);
      }
    });
  };

  if (error) return (
    <div className="text-center p-6">
      <p className="text-danger mb-4">{error}</p>
      <Button variant="outline" onClick={onCancel}>Annuler</Button>
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-4" translate="no">
      {!captured ? (
        <>
          <div className="relative w-full max-w-xs aspect-square rounded-2xl overflow-hidden bg-black">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            {/* Cadre oval */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-56 border-4 border-white rounded-full opacity-70" />
            </div>
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-7xl font-black drop-shadow-lg">{countdown}</span>
              </div>
            )}
            {detecting && countdown === null && (
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <span className="text-white text-sm bg-black/50 px-3 py-1 rounded-full">Visage détecté ✓</span>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" suppressHydrationWarning />
          <p className="text-sm text-gray-500 text-center">
            {detecting ? 'Capture automatique...' : 'Positionnez votre visage dans le cadre'}
          </p>
          <Button variant="outline" onClick={onCancel}>Annuler</Button>
        </>
      ) : (
        <>
          <img src={captured} alt="Selfie" className="w-full max-w-xs aspect-square object-cover rounded-2xl" />
          <div className="flex gap-3 w-full max-w-xs">
            <Button variant="outline" fullWidth onClick={retry}>Reprendre</Button>
            <Button fullWidth onClick={() => onCapture(captured)}>Utiliser</Button>
          </div>
        </>
      )}
    </div>
  );
};

export default CameraCapture;
