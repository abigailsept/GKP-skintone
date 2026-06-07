import { Camera, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Props {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export default function WebcamCapture({ onCapture, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch {
      setError('Unable to access webcam. Please check permissions.');
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [startCamera]);

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        onCapture(file);
        stream?.getTracks().forEach((track) => track.stop());
        onClose();
      }
    }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-gkp-pale/50 p-4 dark:border-gkp-deep/20">
          <h3 className="font-display font-bold text-gkp-deep dark:text-gkp-lavender">Webcam Capture</h3>
          <button onClick={onClose} className="rounded-xl p-1 hover:bg-gkp-pale/40 dark:hover:bg-gkp-deep/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          {error ? (
            <p className="py-8 text-center text-gkp-error">{error}</p>
          ) : (
            <div className="relative overflow-hidden rounded-xl bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="w-full" />
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          <div className="mt-4 flex justify-center gap-3">
            <button onClick={capture} disabled={!!error} className="btn-primary">
              <Camera className="h-5 w-5" />
              Capture Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
