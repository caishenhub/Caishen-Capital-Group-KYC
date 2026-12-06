import React, { useRef, useState } from 'react';
import { DocumentInfo, DocumentKey } from '../types';
import { CameraOverlay } from './CameraOverlay';

interface KycCardProps {
  title: string;
  docKey: DocumentKey;
  info: DocumentInfo;
  onFileChange: (key: DocumentKey, file: File | null) => void;
  disabled?: boolean;
}

const KycCard: React.FC<KycCardProps> = ({ title, docKey, info, onFileChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleBtnClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileChange(docKey, file);
  };

  const handleCameraCapture = (file: File) => {
    onFileChange(docKey, file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0] || null;
    if (file) {
      onFileChange(docKey, file);
    }
  };

  const isPdf = info.file?.type === 'application/pdf' || info.file?.name.toLowerCase().endsWith('.pdf');
  const formattedSize = info.file
    ? info.file.size >= 1024 * 1024
      ? `${(info.file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(info.file.size / 1024))} KB`
    : null;

  return (
    <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-3xl border transition-all duration-200 p-5 sm:p-6 ${
          isDragging
            ? 'border-2 border-dashed border-[#ceff04] bg-[#ceff04]/10'
            : info.file
            ? 'border-slate-200 bg-[#f8fafc]'
            : 'border-dashed border-slate-300 bg-[#f8fafc]/70 hover:border-slate-400'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5 sm:gap-6">
          {/* Preview / Camera Trigger */}
          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            className={`group/preview relative w-full sm:w-48 h-44 sm:h-36 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center shrink-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] ${
              info.previewUrl
                ? 'border-[#ceff04] bg-white shadow-sm'
                : 'border-slate-200 bg-white hover:border-[#1d1c2d]/40'
            }`}
          >
            {info.previewUrl ? (
              <>
                {isPdf ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-[#1d1c2d] p-4">
                    <svg className="w-9 h-9 mb-1.5 text-[#1d1c2d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs font-semibold">Documento PDF</span>
                  </div>
                ) : (
                  <img
                    src={info.previewUrl}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover/preview:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-[#1d1c2d]/55 opacity-0 group-hover/preview:opacity-100 transition-opacity flex flex-col items-center justify-center">
                  <svg className="w-6 h-6 text-[#ceff04] mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="text-white text-xs font-medium">Tomar de nuevo</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-slate-500 group-hover/preview:text-[#1d1c2d] transition-colors px-4 text-center">
                <div className="w-11 h-11 rounded-2xl bg-[#f8fafc] border border-slate-200 flex items-center justify-center mb-2.5 group-hover/preview:bg-[#ceff04]/25 group-hover/preview:border-[#ceff04] transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#1d1c2d]">Abrir cámara</span>
                <span className="text-[11px] text-slate-400 mt-0.5">o arrastra tu archivo aquí</span>
              </div>
            )}
          </button>

          {/* Actions & File Details */}
          <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-slate-500">
                  {info.file ? 'Archivo listo para envío' : 'Captura o sube tu documento'}
                </span>
                {info.file && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d1c2d]">
                    <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    Completado
                  </span>
                )}
              </div>

              <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <svg
                    className={`w-4 h-4 shrink-0 ${info.file ? 'text-[#1d1c2d]' : 'text-slate-300'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-sm font-medium text-[#1d1c2d] truncate">
                    {info.file ? info.file.name : 'Ningún archivo seleccionado'}
                  </span>
                </div>
                {formattedSize && (
                  <span className="text-xs text-slate-400 tabular-nums shrink-0">{formattedSize}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1d1c2d] text-white text-sm font-semibold hover:bg-[#2a2940] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] focus-visible:ring-offset-2"
              >
                <svg className="w-4 h-4 text-[#ceff04]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {info.file ? 'Tomar de nuevo' : 'Usar cámara'}
              </button>

              <button
                type="button"
                onClick={handleBtnClick}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-[#1d1c2d] border border-slate-200 text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] focus-visible:ring-offset-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Subir archivo
              </button>
            </div>
          </div>
        </div>

        {info.error && (
          <div className="mt-4 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-xs font-medium">{info.error}</p>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={inputRef}
        onChange={handleInputChange}
        accept="image/*,.pdf,.png,.jpg,.jpeg,.webp,.heic"
        className="hidden"
      />

      {isCameraOpen && (
        <CameraOverlay
          title={title}
          onCapture={handleCameraCapture}
          onClose={() => setIsCameraOpen(false)}
          facingMode={docKey === 'selfie' ? 'user' : 'environment'}
          docKey={docKey}
        />
      )}
    </div>
  );
};

export default KycCard;
