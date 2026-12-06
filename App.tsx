import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AppStatus, DocumentKey, StepKey, VerificationState, DocumentInfo, SubmissionMetadata } from './types';
import Header from './components/Header';
import KycCard from './components/KycCard';
import SuccessView from './components/SuccessView';
import PrivacyNotice from './components/PrivacyNotice';
import FlowingWaveBackground from './components/FlowingWaveBackground';
import PhaseIllustration from './components/PhaseIllustration';
import Toast from './components/Toast';

// URL de implementación proporcionada por el usuario (sin modificar)
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxdUG1NUAO9LScmUBh-eF9dUUp0QTUntrq7hoIA-GfMOORFU0CEfB0O3hyADfyutEQ/exec';

interface StepConfig {
  key: StepKey;
  docKey?: DocumentKey;
  title: string;
  shortTitle: string;
  description: string;
  missingMessage?: string;
}

const STEPS: StepConfig[] = [
  {
    key: 'front',
    docKey: 'front',
    title: 'Identidad (Frente)',
    shortTitle: 'Identidad Frente',
    description: 'Captura o sube la parte frontal de tu documento oficial vigente con fotografía.',
    missingMessage: 'Falta capturar o subir el frente de tu documento de identidad para continuar.',
  },
  {
    key: 'back',
    docKey: 'back',
    title: 'Identidad (Reverso)',
    shortTitle: 'Identidad Reverso',
    description: 'Captura o sube el reverso de tu documento donde se aprecian los códigos de seguridad.',
    missingMessage: 'Falta capturar o subir el reverso de tu documento de identidad para continuar.',
  },
  {
    key: 'residence',
    docKey: 'residence',
    title: 'Prueba de Domicilio',
    shortTitle: 'Comprobante Domicilio',
    description: 'Sube o fotografía un recibo reciente de servicios (agua, luz o gas) en imagen o PDF.',
    missingMessage: 'Falta subir o capturar tu comprobante de domicilio para continuar.',
  },
  {
    key: 'selfie',
    docKey: 'selfie',
    title: 'Verificación Facial',
    shortTitle: 'Selfie Biométrica',
    description: 'Tómate una fotografía clara mirando directamente a la cámara en un espacio iluminado.',
    missingMessage: 'Falta tomarte o subir tu verificación facial para continuar.',
  },
  {
    key: 'review',
    title: 'Confirmar y Enviar',
    shortTitle: 'Revisión Final',
    description: 'Verifica que todos tus documentos estén correctos antes de enviar tu solicitud.',
  },
];

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.UPLOADING_PHASE);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [toast, setToast] = useState<{ message: string; requiredKey?: DocumentKey } | null>(null);
  const [submissionMeta, setSubmissionMeta] = useState<SubmissionMetadata | null>(null);

  const [state, setState] = useState<VerificationState>({
    front: { file: null, previewUrl: null, error: null },
    back: { file: null, previewUrl: null, error: null },
    residence: { file: null, previewUrl: null, error: null },
    selfie: { file: null, previewUrl: null, error: null },
  });

  const handleFileChange = useCallback((key: DocumentKey, file: File | null) => {
    if (!file) {
      setState((prev) => ({
        ...prev,
        [key]: { file: null, previewUrl: null, error: null },
      }));
      return;
    }

    const maxSize = 12 * 1024 * 1024; // 12 MB
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isImage = file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'].includes(ext);
    const isPdf = file.type === 'application/pdf' || ext === 'pdf';

    let error: string | null = null;
    if (!isImage && !isPdf) {
      error = 'Formato no permitido (JPG, PNG, WEBP, PDF)';
    } else if (file.size > maxSize) {
      error = 'Máximo 12 MB permitido';
    }

    let previewUrl: string | null = null;
    if (!error) {
      previewUrl = URL.createObjectURL(file);
    }

    setState((prev) => {
      if (prev[key].previewUrl) URL.revokeObjectURL(prev[key].previewUrl!);
      return {
        ...prev,
        [key]: { file: error ? null : file, previewUrl, error },
      };
    });
  }, []);

  const isComplete = useMemo(() => {
    return !!(state.front.file && state.back.file && state.residence.file && state.selfie.file);
  }, [state]);

  const activeStep = STEPS[currentStep];

  // Auto-dismiss validation toast immediately when the missing requirement is completed
  useEffect(() => {
    if (toast?.requiredKey) {
      const doc = state[toast.requiredKey];
      if (doc.file && !doc.error) {
        setToast(null);
      }
    }
  }, [state, toast]);

  const isStepCompleted = useCallback(
    (stepIndex: number) => {
      const step = STEPS[stepIndex];
      if (!step.docKey) return isComplete;
      return !!(state[step.docKey].file && !state[step.docKey].error);
    },
    [state, isComplete]
  );

  const validateCurrentStep = useCallback((): boolean => {
    const step = STEPS[currentStep];
    if (!step.docKey) return true;
    const doc = state[step.docKey];
    if (!doc.file || doc.error) {
      setToast({
        message: doc.error
          ? `${doc.error}. Por favor selecciona un archivo válido.`
          : step.missingMessage || 'Completa este paso para continuar.',
        requiredKey: step.docKey,
      });
      return false;
    }
    return true;
  }, [currentStep, state]);

  const goToStep = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= STEPS.length || targetIndex === currentStep) return;
      if (status === AppStatus.SUBMITTING) return;

      if (targetIndex > currentStep) {
        // Validate current step (and any intermediate uncompleted steps) before advancing
        for (let i = currentStep; i < targetIndex; i++) {
          const step = STEPS[i];
          if (step.docKey && (!state[step.docKey].file || state[step.docKey].error)) {
            if (i !== currentStep) {
              setDirection('next');
              setCurrentStep(i);
            }
            setToast({
              message: state[step.docKey].error
                ? `${state[step.docKey].error}. Por favor selecciona un archivo válido.`
                : step.missingMessage || 'Completa este paso para continuar.',
              requiredKey: step.docKey,
            });
            return;
          }
        }
        setDirection('next');
      } else {
        setDirection('prev');
      }

      setToast(null);
      setCurrentStep(targetIndex);
    },
    [currentStep, state, status]
  );

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (currentStep < STEPS.length - 1) {
      setDirection('next');
      setToast(null);
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0 && status !== AppStatus.SUBMITTING) {
      setDirection('prev');
      setToast(null);
      setCurrentStep((prev) => prev - 1);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!isComplete) {
      const firstIncomplete = STEPS.findIndex((s) => s.docKey && !state[s.docKey].file);
      if (firstIncomplete >= 0) {
        setDirection('prev');
        setCurrentStep(firstIncomplete);
        setToast({
          message: STEPS[firstIncomplete].missingMessage || 'Faltan documentos por completar.',
          requiredKey: STEPS[firstIncomplete].docKey,
        });
      }
      return;
    }

    setStatus(AppStatus.SUBMITTING);
    setToast(null);

    try {
      const [front, back, residence, selfie] = await Promise.all([
        fileToBase64(state.front.file!),
        fileToBase64(state.back.file!),
        fileToBase64(state.residence.file!),
        fileToBase64(state.selfie.file!),
      ]);

      const timestamp = new Date().toISOString();
      const platform = 'Caishen Digital Onboarding';
      const userAgent = navigator.userAgent;

      const payload = {
        front,
        back,
        residence,
        selfie, // Esta clave debe coincidir con data.selfie en tu Google Apps Script
        metadata: {
          userAgent,
          timestamp,
          platform,
        },
      };

      // Se usa mode: 'no-cors' para evitar problemas de CORS con Google Apps Script
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });

      setSubmissionMeta({
        userAgent,
        timestamp,
        platform,
        documentNames: {
          front: state.front.file!.name,
          back: state.back.file!.name,
          residence: state.residence.file!.name,
          selfie: state.selfie.file!.name,
        },
      });

      // En modo no-cors no podemos leer la respuesta, así que asumimos éxito si no hay error de red
      setStatus(AppStatus.SUCCESS);

      // Limpiar URLs de previsualización para liberar memoria
      (Object.values(state) as DocumentInfo[]).forEach((doc) => {
        if (doc.previewUrl) URL.revokeObjectURL(doc.previewUrl);
      });
    } catch (err) {
      console.error('Error al enviar:', err);
      setToast({
        message: 'Error de conexión al enviar los documentos. Por favor, intente de nuevo.',
      });
      setStatus(AppStatus.UPLOADING_PHASE);
    }
  };

  const handleReset = () => {
    setState({
      front: { file: null, previewUrl: null, error: null },
      back: { file: null, previewUrl: null, error: null },
      residence: { file: null, previewUrl: null, error: null },
      selfie: { file: null, previewUrl: null, error: null },
    });
    setCurrentStep(0);
    setDirection('next');
    setSubmissionMeta(null);
    setToast(null);
    setStatus(AppStatus.UPLOADING_PHASE);
  };

  if (status === AppStatus.SUCCESS) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center p-4 sm:p-8">
        <FlowingWaveBackground />
        <div className="relative z-10 w-full">
          <SuccessView onReset={handleReset} metadata={submissionMeta} />
        </div>
      </div>
    );
  }

  const prevStepConfig = currentStep > 0 ? STEPS[currentStep - 1] : null;
  const nextStepConfig = currentStep < STEPS.length - 1 ? STEPS[currentStep + 1] : null;

  return (
    <div className="min-h-screen relative flex flex-col">
      <FlowingWaveBackground />
      <Toast message={toast?.message || null} onDismiss={() => setToast(null)} />

      {/* Subtle Floating Top Bar */}
      <Header currentStep={currentStep + 1} totalSteps={STEPS.length} />

      {/* Carousel Viewport */}
      <main className="flex-1 relative z-10 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="w-full max-w-[1400px] mx-auto flex items-center justify-center gap-6 xl:gap-8">
          {/* Left Side Preview Card (xl+) */}
          {prevStepConfig ? (
            <button
              type="button"
              onClick={handlePrev}
              disabled={status === AppStatus.SUBMITTING}
              className="hidden xl:flex flex-col justify-between w-[250px] min-h-[340px] shrink-0 rounded-[2rem] bg-white/75 backdrop-blur-sm border border-slate-200/80 p-6 shadow-preview text-left opacity-65 hover:opacity-95 hover:-translate-x-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d]"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-400 tabular-nums mb-5">
                  <span>Paso {currentStep}</span>
                  {isStepCompleted(currentStep - 1) && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      Listo
                    </span>
                  )}
                </div>
                <div className="flex justify-center my-4">
                  <PhaseIllustration stepKey={prevStepConfig.key} className="w-24 h-20 opacity-85" />
                </div>
                <h3 className="text-base font-bold text-[#1d1c2d] mt-3">{prevStepConfig.shortTitle}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{prevStepConfig.description}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1d1c2d] mt-5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Volver
              </div>
            </button>
          ) : (
            <div className="hidden xl:block w-[250px] shrink-0" aria-hidden="true" />
          )}

          {/* Active Center Card */}
          <section
            aria-label={activeStep.title}
            className="w-full max-w-[820px] bg-white rounded-[2.5rem] shadow-card border border-slate-100 overflow-hidden"
          >
            {/* Animated Phase Content */}
            <div
              key={activeStep.key}
              className={`px-6 sm:px-10 md:px-14 pt-8 sm:pt-11 pb-6 sm:pb-8 ${
                direction === 'next' ? 'animate-slide-right' : 'animate-slide-left'
              }`}
            >
              {/* Phase SVG Illustration + Header */}
              <div className="text-center mb-7 sm:mb-8">
                <div className="flex justify-center mb-4">
                  <PhaseIllustration stepKey={activeStep.key} className="w-32 h-24 sm:w-36 sm:h-28" />
                </div>
                <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#1d1c2d] leading-tight">
                  {activeStep.title}
                </h1>
                <p className="text-sm sm:text-[15px] text-slate-500 mt-2 max-w-lg mx-auto leading-relaxed">
                  {activeStep.description}
                </p>
              </div>

              {/* Phase Body */}
              {activeStep.docKey ? (
                <KycCard
                  title={activeStep.title}
                  docKey={activeStep.docKey}
                  info={state[activeStep.docKey]}
                  onFileChange={handleFileChange}
                  disabled={status === AppStatus.SUBMITTING}
                />
              ) : (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {(['front', 'back', 'residence', 'selfie'] as DocumentKey[]).map((key, idx) => {
                      const doc = state[key];
                      const stepMeta = STEPS[idx];
                      const isPdf =
                        doc.file?.type === 'application/pdf' ||
                        doc.file?.name.toLowerCase().endsWith('.pdf');

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => goToStep(idx)}
                          disabled={status === AppStatus.SUBMITTING}
                          className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200/80 hover:border-[#1d1c2d]/30 hover:bg-white transition-all text-left"
                        >
                          <div className="w-14 h-12 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                            {doc.previewUrl ? (
                              isPdf ? (
                                <span className="text-[11px] font-bold text-[#1d1c2d]">PDF</span>
                              ) : (
                                <img
                                  src={doc.previewUrl}
                                  alt={stepMeta.shortTitle}
                                  className="w-full h-full object-cover"
                                />
                              )
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#1d1c2d] truncate">
                              {stepMeta.shortTitle}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {doc.file ? doc.file.name : 'Pendiente'}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-slate-400 group-hover:text-[#1d1c2d] transition-colors shrink-0">
                            Editar
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <PrivacyNotice />
                </div>
              )}
            </div>

            {/* Bottom Carousel Bar: Anterior · Pagination Dots · Continuar / Enviar */}
            <div className="px-6 sm:px-10 md:px-14 py-5 sm:py-6 border-t border-slate-100 bg-[#f8fafc]/50 flex items-center justify-between gap-4">
              {/* Left: Anterior */}
              <div className="flex-1 flex justify-start">
                {currentStep > 0 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={status === AppStatus.SUBMITTING}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#1d1c2d] hover:bg-slate-200/60 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d]"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                    Anterior
                  </button>
                ) : (
                  <span className="w-20" aria-hidden="true" />
                )}
              </div>

              {/* Center: Pagination Dots */}
              <nav aria-label="Progreso de verificación" className="flex items-center gap-2 shrink-0">
                {STEPS.map((step, idx) => {
                  const isActive = idx === currentStep;
                  const completed = isStepCompleted(idx);
                  return (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => goToStep(idx)}
                      aria-label={`Ir al paso ${idx + 1}: ${step.shortTitle}`}
                      aria-current={isActive ? 'step' : undefined}
                      className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] ${
                        isActive
                          ? 'w-7 bg-[#1d1c2d]'
                          : completed
                          ? 'w-2.5 bg-[#ceff04] ring-1 ring-[#1d1c2d]/25 hover:scale-125'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  );
                })}
              </nav>

              {/* Right: Primary CTA */}
              <div className="flex-1 flex justify-end">
                {currentStep < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#ceff04] text-[#1d1c2d] text-sm font-bold shadow-sm hover:brightness-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] focus-visible:ring-offset-2"
                  >
                    Continuar
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={status === AppStatus.SUBMITTING}
                    className={`inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#ceff04] text-[#1d1c2d] text-sm font-bold shadow-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d] focus-visible:ring-offset-2 ${
                      status === AppStatus.SUBMITTING
                        ? 'opacity-75 cursor-wait'
                        : 'hover:brightness-95 active:scale-[0.98]'
                    }`}
                  >
                    {status === AppStatus.SUBMITTING ? (
                      <>
                        <span className="w-4 h-4 border-2 border-[#1d1c2d] border-t-transparent rounded-full animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Enviar Verificación
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
                        </svg>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Right Side Preview Card (xl+) */}
          {nextStepConfig ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={status === AppStatus.SUBMITTING}
              className="hidden xl:flex flex-col justify-between w-[250px] min-h-[340px] shrink-0 rounded-[2rem] bg-white/75 backdrop-blur-sm border border-slate-200/80 p-6 shadow-preview text-left opacity-65 hover:opacity-95 hover:translate-x-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1c2d]"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-400 tabular-nums mb-5">
                  <span>Paso {currentStep + 2}</span>
                  <span>Siguiente</span>
                </div>
                <div className="flex justify-center my-4">
                  <PhaseIllustration stepKey={nextStepConfig.key} className="w-24 h-20 opacity-85" />
                </div>
                <h3 className="text-base font-bold text-[#1d1c2d] mt-3">{nextStepConfig.shortTitle}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{nextStepConfig.description}</p>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-[#1d1c2d] mt-5">
                Siguiente
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ) : (
            <div className="hidden xl:block w-[250px] shrink-0" aria-hidden="true" />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
