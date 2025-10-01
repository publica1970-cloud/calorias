import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import CalorieResult from './components/CalorieResult';
import Spinner from './components/Spinner';
import { analyzeImageForCalories } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { AnalysisResult, CalorieInfo, CalorieError } from './types';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File) => {
    setImageFile(file);
    setAnalysisResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleReset = useCallback(() => {
    setImageFile(null);
    setImagePreviewUrl(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleAnalyzeClick = async () => {
    if (!imageFile) {
      setError('Por favor, selecciona una imagen primero.');
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);

    try {
      const { data, mimeType } = await fileToBase64(imageFile);
      const result = await analyzeImageForCalories(data, mimeType);
      
      if ('error' in result) {
        setError((result as CalorieError).error);
      } else {
        setAnalysisResult(result);
      }
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error al procesar la imagen.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <main className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
        <header className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            CalorieSnap
          </h1>
          <p className="text-slate-500 mt-2">
            Mide las calorías de tu comida con una foto.
          </p>
        </header>

        <div className="content-area">
          {!imagePreviewUrl && (
             <ImageUploader onImageSelect={handleImageSelect} imagePreviewUrl={null} reset={handleReset} />
          )}

          {imagePreviewUrl && !analysisResult && !isLoading && !error && (
            <>
              <ImageUploader onImageSelect={handleImageSelect} imagePreviewUrl={imagePreviewUrl} reset={handleReset} />
              <div className="mt-6 text-center">
                <button
                  onClick={handleAnalyzeClick}
                  disabled={isLoading}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition-all text-lg shadow-md hover:shadow-lg disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  Analizar Comida
                </button>
              </div>
            </>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center space-y-4 py-10">
              <Spinner />
              <p className="text-slate-600 animate-pulse">Analizando imagen...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {analysisResult && 'totalCalories' in analysisResult && (
            <CalorieResult data={analysisResult as CalorieInfo} />
          )}

        </div>
      </main>
      <footer className="text-center mt-8 text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} CalorieSnap. Potenciado por Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;