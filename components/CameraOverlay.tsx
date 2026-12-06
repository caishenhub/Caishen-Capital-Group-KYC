import React, { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaceLandmarker, FilesetResolver, DrawingUtils, NormalizedLandmark } from '@mediapipe/tasks-vision';
import { DocumentKey } from '../types';

interface CameraOverlayProps {
  onCapture: (file: File) => void;
  onClose: () => void;
  facingMode?: 'user' | 'environment';
  title: string;
  docKey: DocumentKey;
}

type FaceAlignmentState = 'initializing' | 'searching' | 'too_far' | 'too_close' | 'off_center' | 'ready' | 'unavailable';

const ALIGNMENT_LABELS: Record<FaceAlignmentState, string> = {
  initializing: 'Calibrando detección facial...',
  searching: 'Ubica tu rostro dentro del marco',
  too_far: 'Acércate un poco más a la cámara',
  too_close: 'Aléjate un poco de la cámara',
  off_center: 'Centra tu rostro en el encuadre',
  ready: 'Rostro detectado · Listo para capturar',
  unavailable: 'Rostro en el centro del marco',
};

export const CameraOverlay: React.FC<CameraOverlayProps> = ({
  onCapture,
  onClose,
  facingMode = 'environment',
  title,
  docKey,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement>(null);
  const [, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faceState, setFaceState] = useState<FaceAlignmentState>('initializing');

  useEffect(() => {
    let isMounted = true;
    let localStream: MediaStream | null = null;

    async function setupCamera() {
      try {
        const constraints = {
          video: {
            facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!isMounted) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStream = mediaStream;
        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          try {
            await videoRef.current.play();
          } catch (playError: any) {
            if (playError.name !== 'AbortError') {
              console.error('Video play error:', playError);
            }
          }
        }
        if (isMounted) setIsLoading(false);
      } catch (err) {
        if (isMounted) {
          console.error('Error accessing camera:', err);
          setError('Acceso denegado. Por favor, habilite los permisos de cámara en su navegador.');
          setIsLoading(false);
        }
      }
    }

    setupCamera();

    return () => {
      isMounted = false;
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [facingMode]);

  // Real-time interactive biometric face mesh for selfie capture
  useEffect(() => {
    if (docKey !== 'selfie' || isLoading || error) return;

    let isCancelled = false;
    let rafId: number | null = null;
    let faceLandmarker: FaceLandmarker | null = null;
    let lastVideoTime = -1;

    const evaluateAlignment = (landmarks: NormalizedLandmark[]): FaceAlignmentState => {
      let minX = 1;
      let maxX = 0;
      let minY = 1;
      let maxY = 0;
      for (const pt of landmarks) {
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      const width = maxX - minX;
      const height = maxY - minY;
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      if (height < 0.24 || width < 0.14) return 'too_far';
      if (height > 0.78 || width > 0.58) return 'too_close';
      if (Math.abs(centerX - 0.5) > 0.18 || Math.abs(centerY - 0.48) > 0.18) return 'off_center';
      return 'ready';
    };

    const drawBiometricMesh = (
      ctx: CanvasRenderingContext2D,
      drawingUtils: DrawingUtils,
      landmarks: NormalizedLandmark[],
      w: number,
      h: number,
      aligned: boolean
    ) => {
      // Fine white wireframe tessellation mesh
      drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
        color: 'rgba(255, 255, 255, 0.32)',
        lineWidth: 0.85,
      });

      // Crisp structural contours
      drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, {
        color: aligned ? 'rgba(206, 255, 4, 0.85)' : 'rgba(255, 255, 255, 0.72)',
        lineWidth: 1.4,
      });
      drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, {
        color: 'rgba(255, 255, 255, 0.85)',
        lineWidth: 1.1,
      });
      drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, {
        color: 'rgba(255, 255, 255, 0.85)',
        lineWidth: 1.1,
      });
      drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LIPS, {
        color: 'rgba(255, 255, 255, 0.75)',
        lineWidth: 1.0,
      });

      // Subtle biometric vertex nodes
      ctx.fillStyle = aligned ? '#ceff04' : 'rgba(255, 255, 255, 0.8)';
      for (let i = 0; i < landmarks.length; i += 6) {
        const pt = landmarks[i];
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    async function initFaceMesh() {
      try {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        if (isCancelled) return;

        faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        if (isCancelled) {
          faceLandmarker.close();
          return;
        }

        setFaceState('searching');

        const renderLoop = () => {
          if (isCancelled) return;
          const video = videoRef.current;
          const overlay = meshCanvasRef.current;

          if (video && overlay && video.readyState >= 2 && video.videoWidth > 0) {
            if (overlay.width !== video.videoWidth || overlay.height !== video.videoHeight) {
              overlay.width = video.videoWidth;
              overlay.height = video.videoHeight;
            }

            if (video.currentTime !== lastVideoTime && faceLandmarker) {
              lastVideoTime = video.currentTime;
              const results = faceLandmarker.detectForVideo(video, performance.now());
              const ctx = overlay.getContext('2d');

              if (ctx) {
                ctx.clearRect(0, 0, overlay.width, overlay.height);
                if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                  const landmarks = results.faceLandmarks[0];
                  const nextState = evaluateAlignment(landmarks);
                  setFaceState(nextState);
                  const drawingUtils = new DrawingUtils(ctx);
                  drawBiometricMesh(
                    ctx,
                    drawingUtils,
                    landmarks,
                    overlay.width,
                    overlay.height,
                    nextState === 'ready'
                  );
                } else {
                  setFaceState('searching');
                }
              }
            }
          }

          rafId = requestAnimationFrame(renderLoop);
        };

        rafId = requestAnimationFrame(renderLoop);
      } catch (meshErr) {
        console.warn('Biometric mesh unavailable, using standard framing:', meshErr);
        if (!isCancelled) {
          setFaceState('unavailable');
        }
      }
    }

    initFaceMesh();

    return () => {
      isCancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (faceLandmarker) {
        try {
          faceLandmarker.close();
        } catch {
          // ignore close errors during teardown
        }
      }
    };
  }, [docKey, isLoading, error]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const file = new File([blob], `kyc_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
              onCapture(file);
              onClose();
            }
          },
          'image/jpeg',
          0.95
        );
      }
    }
  };

  const renderFramingGuide = () => {
    if (isLoading || error) return null;

    if (docKey === 'selfie') {
      const isReady = faceState === 'ready';
      const bracketColor = isReady ? 'border-[#ceff04]' : 'border-[#ceff04]/75';

      return (
        <div className="flex flex-col items-center justify-center w-full px-4">
          {/* Spacious biometric framing area with corner brackets */}
          <div className="relative w-[84vw] max-w-[440px] sm:max-w-[500px] md:max-w-[560px] aspect-[4/4.2] max-h-[64dvh] flex items-center justify-center">
            {/* Corner Brackets */}
            <span className={`absolute top-0 left-0 w-11 h-11 sm:w-14 sm:h-14 border-t-[3.5px] border-l-[3.5px] rounded-tl-3xl transition-colors duration-200 ${bracketColor}`} />
            <span className={`absolute top-0 right-0 w-11 h-11 sm:w-14 sm:h-14 border-t-[3.5px] border-r-[3.5px] rounded-tr-3xl transition-colors duration-200 ${bracketColor}`} />
            <span className={`absolute bottom-0 left-0 w-11 h-11 sm:w-14 sm:h-14 border-b-[3.5px] border-l-[3.5px] rounded-bl-3xl transition-colors duration-200 ${bracketColor}`} />
            <span className={`absolute bottom-0 right-0 w-11 h-11 sm:w-14 sm:h-14 border-b-[3.5px] border-r-[3.5px] rounded-br-3xl transition-colors duration-200 ${bracketColor}`} />

            {/* Subtle spacious oval guide (non-intrusive) */}
            <div
              className={`w-[72%] h-[82%] rounded-[50%] border transition-colors duration-200 ${
                isReady ? 'border-[#ceff04]/70' : 'border-white/25 border-dashed'
              }`}
            />
          </div>

          {/* Guidance status cleanly placed below the face frame */}
          <div
            className={`mt-4 px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 backdrop-blur-md ${
              isReady
                ? 'bg-[#ceff04] text-[#1d1c2d] shadow-[0_0_24px_rgba(206,255,4,0.35)]'
                : 'bg-[#1d1c2d]/80 text-white border border-white/20'
            }`}
          >
            {ALIGNMENT_LABELS[faceState]}
          </div>
        </div>
      );
    }

    if (docKey === 'residence') {
      return (
        <div className="w-[82vw] h-[110vw] max-w-[420px] max-h-[560px] border-[3px] border-white/45 rounded-[22px] shadow-[0_0_0_9999px_rgba(0,0,0,0.7)] flex flex-col items-center justify-end pb-8">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.18em] shadow-2xl">
            Factura / Recibo (Formato Carta)
          </div>
        </div>
      );
    }

    // Default: ID Card (Front/Back)
    return (
      <div className="w-[88vw] aspect-[1.58/1] max-w-[540px] border-[3px] border-white/45 rounded-[32px] shadow-[0_0_0_9999px_rgba(0,0,0,0.7)] flex flex-col items-center justify-end pb-8">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.18em] shadow-2xl">
          Encuadre el Documento
        </div>
      </div>
    );
  };

  const isSelfieReady = docKey === 'selfie' && faceState === 'ready';

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col h-[100dvh] w-screen overflow-hidden animate-fade-in">
      <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-black/80 via-black/35 to-transparent flex items-start justify-between px-6 sm:px-8 pt-7 sm:pt-9 z-30">
        <div className="flex flex-col">
          <span className="text-[#ceff04] text-[10px] font-bold uppercase tracking-[0.25em] mb-1">
            Captura de Verificación
          </span>
          <h3 className="text-white text-sm font-bold tracking-wide">{title}</h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar cámara"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-2xl border border-white/20 hover:bg-white/20 active:scale-90 transition-all shadow-2xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="relative flex-1 w-full bg-[#050508] flex items-center justify-center overflow-hidden">
        {isLoading && (
          <div className="flex flex-col items-center z-20">
            <div className="w-12 h-12 border-[3px] border-[#ceff04] border-t-transparent rounded-full animate-spin mb-5"></div>
            <p className="text-white/50 text-xs font-semibold uppercase tracking-[0.3em]">Inicializando Cámara</p>
          </div>
        )}

        {error ? (
          <div className="z-20 max-w-sm text-center px-10">
            <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-[32px] mb-8 backdrop-blur-xl">
              <svg className="w-12 h-12 text-red-500 mx-auto mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-white text-xs font-semibold leading-relaxed">{error}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-4 bg-white text-black rounded-2xl font-bold text-xs uppercase tracking-[0.15em] shadow-2xl active:scale-95 transition-transform"
            >
              Volver
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                isLoading ? 'opacity-0' : 'opacity-100'
              } ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />
            {docKey === 'selfie' && (
              <canvas
                ref={meshCanvasRef}
                className={`absolute inset-0 w-full h-full object-cover pointer-events-none z-[5] ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                }`}
              />
            )}
          </>
        )}

        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
          {renderFramingGuide()}
        </div>
      </div>

      <div className="h-28 sm:h-32 bg-black flex flex-col items-center justify-center px-10 relative z-30 border-t border-white/10">
        {!isLoading && !error && (
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={capturePhoto}
              aria-label="Capturar fotografía"
              className={`w-20 h-20 rounded-full border-[5px] p-1.5 flex items-center justify-center group active:scale-90 transition-all duration-150 ${
                isSelfieReady ? 'border-[#ceff04]/70' : 'border-white/20'
              }`}
            >
              <div
                className={`w-full h-full rounded-full transition-all ${
                  isSelfieReady
                    ? 'bg-[#ceff04] shadow-[0_0_32px_rgba(206,255,4,0.45)]'
                    : 'bg-white group-hover:bg-[#ceff04]'
                }`}
              ></div>
            </button>
            <span className="text-white/40 text-[10px] font-semibold uppercase tracking-[0.35em]">
              Pulsar para capturar
            </span>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>,
    document.body
  );
};
