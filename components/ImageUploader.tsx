import React, { useState, useRef, useCallback, useEffect } from 'react';
import CameraIcon from './icons/CameraIcon';
import UploadIcon from './icons/UploadIcon';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  imagePreviewUrl: string | null;
  reset: () => void;
}

const CameraView: React.FC<{ onCapture: (file: File) => void; onCancel: () => void }> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("No se pudo acceder a la cámara. Por favor, revisa los permisos.");
        onCancel();
      }
    };
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [onCancel]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        canvasRef.current.toBlob(blob => {
          if (blob) {
            const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            onCapture(file);
          }
        }, 'image/jpeg');
      }
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden flex flex-col items-center justify-center">
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
      <canvas ref={canvasRef} className="hidden"></canvas>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
        <button onClick={handleCapture} className="bg-primary hover:bg-primary-dark text-white font-bold p-4 rounded-full shadow-lg transition-colors">
          <CameraIcon className="w-8 h-8"/>
        </button>
         <button onClick={onCancel} className="bg-slate-600 hover:bg-slate-700 text-white font-bold p-4 rounded-full shadow-lg transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    </div>
  );
};

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, imagePreviewUrl, reset }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageSelect(event.target.files[0]);
    }
  };
  
  const openFileDialog = () => fileInputRef.current?.click();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);
  
  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImageSelect(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [onImageSelect]);

  const handleOpenCamera = () => {
    setShowCamera(true);
  };
  
  const handleCapture = (file: File) => {
    onImageSelect(file);
    setShowCamera(false);
  }

  if (imagePreviewUrl) {
    return (
      <div className="w-full text-center">
        <img src={imagePreviewUrl} alt="Food preview" className="w-full max-h-[400px] object-contain rounded-lg shadow-md mb-4"/>
        <button onClick={reset} className="mt-2 bg-slate-500 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-all">
          Cambiar Imagen
        </button>
      </div>
    );
  }

  if (showCamera) {
      return <CameraView onCapture={handleCapture} onCancel={() => setShowCamera(false)} />
  }

  return (
    <div 
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`w-full p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-primary-dark bg-primary-light/20' : 'border-slate-300 hover:border-primary'}`}
      onClick={openFileDialog}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <div className="flex flex-col items-center justify-center text-slate-500">
        <UploadIcon className="w-12 h-12 mb-4 text-slate-400"/>
        <p className="font-semibold">Arrastra una imagen o <span className="text-primary-dark">haz clic</span> para buscar</p>
        <p className="text-sm mt-1">PNG, JPG, WEBP</p>
        <div className="relative flex items-center justify-center w-full my-4">
            <div className="flex-grow border-t border-slate-300"></div>
            <span className="flex-shrink mx-4 text-slate-400 text-sm">O</span>
            <div className="flex-grow border-t border-slate-300"></div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); handleOpenCamera(); }} 
          className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
        >
          <CameraIcon />
          Usar Cámara
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;