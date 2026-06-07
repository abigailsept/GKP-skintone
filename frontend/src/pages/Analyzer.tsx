import { Camera, Upload } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeImage } from '../api/client';
import LoadingScreen from '../components/LoadingScreen';
import WebcamCapture from '../components/WebcamCapture';
import { useAnalysis } from '../context/AnalysisContext';

export default function Analyzer() {
  const navigate = useNavigate();
  const { setResult } = useAnalysis();
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setError(null);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onAnalyze = async () => {
    if (!selectedFile) {
      setError('Please upload or capture an image first.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await analyzeImage(selectedFile);
      setResult(result);
      navigate('/results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Analyzing your skin tone..." />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-gkp-deep dark:text-gkp-lavender sm:text-4xl">
          Shade Analyzer
        </h1>
        <p className="mt-3 text-gkp-muted dark:text-dark-text/60">
          Upload a photo or use your webcam for AI-powered skin tone analysis
        </p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`glass-card border-2 border-dashed p-8 transition-all ${
          dragOver ? 'border-gkp-deep bg-gkp-pale/30 ring-2 ring-gkp-lavender/30' : 'border-gkp-pale/80'
        }`}
      >
        {preview ? (
          <div className="space-y-6">
            <img
              src={preview}
              alt="Preview"
              className="mx-auto max-h-80 rounded-2xl object-contain shadow-md ring-2 ring-gkp-pale"
            />
            <button
              onClick={() => { setPreview(null); setSelectedFile(null); }}
              className="text-sm font-medium text-gkp-deep hover:underline dark:text-gkp-lavender"
            >
              Choose different image
            </button>
          </div>
        ) : (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gkp-pale/50">
              <Upload className="h-8 w-8 text-gkp-soft" />
            </div>
            <p className="font-medium text-gkp-text dark:text-dark-text">Drag & drop your photo here</p>
            <p className="mt-1 text-sm text-gkp-muted dark:text-dark-text/50">or use the buttons below</p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <label className="btn-secondary cursor-pointer">
            <Upload className="h-5 w-5" />
            Upload Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
          <button onClick={() => setShowWebcam(true)} className="btn-secondary">
            <Camera className="h-5 w-5" />
            Use Webcam
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-gkp-error/30 bg-gkp-error/10 p-4 text-center text-gkp-error">
          {error}
        </div>
      )}

      <div className="text-center">
        <button
          onClick={onAnalyze}
          disabled={!selectedFile}
          className="btn-primary px-10 py-4 text-lg"
        >
          Analyze My Shade
        </button>
      </div>

      {showWebcam && (
        <WebcamCapture
          onCapture={handleFile}
          onClose={() => setShowWebcam(false)}
        />
      )}
    </div>
  );
}
