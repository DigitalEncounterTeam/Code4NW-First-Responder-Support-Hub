
import React, { useState, useEffect, useCallback } from 'react';
import { UrgencyLevel, AssessmentResult, Question, Resource, UrgencyResponse } from './types';
import UrgencyMeter from './components/UrgencyMeter';
import AdminDashboard from './components/AdminDashboard';
import { getPersonalizedAdvice } from './services/geminiService';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [step, setStep] = useState<'intro' | 'questions' | 'results'>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [isPinError, setIsPinError] = useState(false);
  
  // Dynamic content state
  const [questions, setQuestions] = useState<Question[]>(storageService.getQuestions());
  const [resources, setResources] = useState<Resource[]>(storageService.getResources());
  const [urgencyResponses, setUrgencyResponses] = useState<UrgencyResponse[]>(storageService.getUrgencyResponses());
  const [config, setConfig] = useState(storageService.getConfig());

  const refreshData = () => {
    setQuestions(storageService.getQuestions());
    setResources(storageService.getResources());
    setUrgencyResponses(storageService.getUrgencyResponses());
    setConfig(storageService.getConfig());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const maxPossibleScore = questions.reduce((acc, q) => {
    const maxVal = q.options.length > 0 ? Math.max(...q.options.map(o => o.value)) : 0;
    return acc + maxVal;
  }, 0);

  const determineUrgency = (score: number, currentAnswers: Record<number, number>): UrgencyLevel => {
    const hasCriticalFlag = questions.some(q => {
      const selectedValue = currentAnswers[q.id];
      const selectedOption = q.options.find(o => o.value === selectedValue);
      return selectedOption?.critical === true;
    });

    // Sort responses by minScore descending
    const sortedResponses = [...urgencyResponses].sort((a, b) => b.minScore - a.minScore);

    if (hasCriticalFlag) {
      // If critical flag, return the highest level available
      return sortedResponses[0]?.urgency || 'STABLE';
    }

    // Find the first matching threshold
    const match = sortedResponses.find(r => score >= r.minScore);
    return match ? match.urgency : (sortedResponses[sortedResponses.length - 1]?.urgency || 'STABLE');
  };

  const handleAnswer = (questionId: number, value: number) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      calculateResults(newAnswers);
    }
  };

  const calculateResults = async (finalAnswers: Record<number, number>) => {
    setIsLoading(true);
    const score = Object.values(finalAnswers).reduce((a, b) => a + b, 0);
    const urgency = determineUrgency(score, finalAnswers);
    
    setStep('results');
    
    // Increment assessment count
    storageService.incrementAssessmentCount();
    refreshData();
    
    const summary = await getPersonalizedAdvice(finalAnswers, urgency, score);
    
    setResult({
      score,
      urgency,
      timestamp: new Date().toISOString(),
      answers: finalAnswers,
      aiSummary: summary
    });
    setIsLoading(false);
  };

  const resetAssessment = () => {
    setStep('intro');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-slate-900 text-white py-6 px-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep('intro')}>
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <h1 className="text-xl font-bold tracking-tight">{config.appName}</h1>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setStep('results')}
              className="hidden md:block text-sm font-medium hover:text-blue-300 transition-colors"
            >
              Resources
            </button>
            <button 
              onClick={() => {
                if (config.adminPin === '') {
                  setIsAdminOpen(true);
                } else {
                  setIsPinModalOpen(true);
                  setPinEntry('');
                  setIsPinError(false);
                }
              }}
              className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
              title="Admin Settings"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
          </div>
        </div>
      </header>

      {/* PIN Modal */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-[110] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-800">Admin Access</h3>
              <p className="text-slate-500 text-sm">Enter your 4-digit PIN to continue</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div 
                    key={i}
                    className={`w-12 h-16 border-2 rounded-xl flex items-center justify-center text-2xl font-bold transition-all ${
                      isPinError ? 'border-red-500 bg-red-50 text-red-600' : 
                      pinEntry.length > i ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    {pinEntry.length > i ? '•' : ''}
                  </div>
                ))}
              </div>

              {isPinError && (
                <p className="text-center text-red-500 text-xs font-bold animate-bounce">Incorrect PIN. Please try again.</p>
              )}

              <div className="grid grid-cols-3 gap-3 pt-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => {
                      if (pinEntry.length < 4) {
                        const newPin = pinEntry + num;
                        setPinEntry(newPin);
                        setIsPinError(false);
                        if (newPin === (config.adminPin || '1234')) {
                          setIsAdminOpen(true);
                          setIsPinModalOpen(false);
                        } else if (newPin.length === 4) {
                          setIsPinError(true);
                          setTimeout(() => setPinEntry(''), 500);
                        }
                      }
                    }}
                    className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xl transition-colors active:scale-95"
                  >
                    {num}
                  </button>
                ))}
                <button 
                  onClick={() => setPinEntry('')}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 font-bold text-xs uppercase transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={() => {
                    if (pinEntry.length < 4) {
                      const newPin = pinEntry + '0';
                      setPinEntry(newPin);
                      setIsPinError(false);
                      if (newPin === (config.adminPin || '1234')) {
                        setIsAdminOpen(true);
                        setIsPinModalOpen(false);
                      } else if (newPin.length === 4) {
                        setIsPinError(true);
                        setTimeout(() => setPinEntry(''), 500);
                      }
                    }
                  }}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xl transition-colors active:scale-95"
                >
                  0
                </button>
                <button 
                  onClick={() => setIsPinModalOpen(false)}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-red-500 font-bold text-xs uppercase transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Overlay */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <AdminDashboard onClose={() => setIsAdminOpen(false)} onDataUpdate={refreshData} />
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 mt-8">
        {step === 'intro' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">{config.appName} Wellness Check</h2>
            <p className="text-slate-600 mb-6 leading-relaxed">
              {config.appDescription}
            </p>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8">
              <p className="text-sm text-blue-800 font-medium">
                Note: This is not a clinical diagnosis. If you are in immediate danger, please use the emergency contacts listed at the bottom of the page.
              </p>
            </div>
            <button 
              onClick={() => setStep('questions')}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-blue-200 transition-all transform hover:scale-[1.02] active:scale-95"
            >
              Start Assessment
            </button>
          </div>
        )}

        {step === 'questions' && questions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 transition-all">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                  {questions[currentQuestionIndex].category}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300" 
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mb-8 leading-tight">
              {questions[currentQuestionIndex].text}
            </h3>

            <div className="grid gap-4">
              {questions[currentQuestionIndex].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(questions[currentQuestionIndex].id, option.value)}
                  className="w-full text-left p-5 border-2 border-slate-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group flex items-center justify-between"
                >
                  <span className="font-medium text-slate-700 group-hover:text-blue-700">{option.label}</span>
                  <svg className="w-5 h-5 text-slate-300 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>

            <div className="mt-8 flex justify-between">
              <button 
                onClick={() => currentQuestionIndex > 0 ? setCurrentQuestionIndex(prev => prev - 1) : setStep('intro')}
                className="text-slate-400 font-medium hover:text-slate-600 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
            </div>
          </div>
        )}

        {step === 'results' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <UrgencyMeter 
                  score={result?.score || 0} 
                  maxScore={maxPossibleScore} 
                  urgency={result?.urgency || 'STABLE'} 
                />
                
                <div className={`mt-4 p-4 rounded-xl border-2 ${
                  result?.urgency === 'CRITICAL' ? 'bg-red-50 border-red-200 text-red-800' :
                  result?.urgency === 'HIGH' ? 'bg-orange-50 border-orange-200 text-orange-800' :
                  result?.urgency === 'MODERATE' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                  'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  <h4 className="font-bold flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {result?.urgency || 'STABLE'} Status
                  </h4>
                  <p className="text-sm opacity-90">
                    {!result && "Please complete the assessment to see your status."}
                    {result && (
                      urgencyResponses.find(r => r.urgency === result.urgency)?.message || 
                      "Your status has been updated based on your responses."
                    )}
                  </p>
                </div>
              </div>

              <div className="md:col-span-2 bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                <h3 className="text-2xl font-bold text-slate-800 mb-4">Recommended Actions</h3>
                
                {/* Custom Admin Recommendation */}
                {result && urgencyResponses.find(r => r.urgency === result.urgency) && (
                  <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <h5 className="text-blue-800 font-bold text-sm mb-1 uppercase tracking-wider">Primary Recommendation</h5>
                    <p className="text-slate-700 font-medium">
                      {urgencyResponses.find(r => r.urgency === result.urgency)?.recommendedAction}
                    </p>
                    {urgencyResponses.find(r => r.urgency === result.urgency)?.resourceName && (
                      <div className="mt-3">
                        {(() => {
                          const linkedRes = resources.find(res => res.name === urgencyResponses.find(r => r.urgency === result.urgency)?.resourceName);
                          if (linkedRes) {
                            return (
                              <a 
                                href={`tel:${linkedRes.phone.replace(/[^0-9]/g, '')}`}
                                className="inline-flex items-center gap-2 bg-blue-600 text-white text-xs font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                Call {linkedRes.name}
                              </a>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    )}
                  </div>
                )}

                <h5 className="text-slate-400 font-bold text-[10px] mb-2 uppercase tracking-widest">Personalized AI Guidance</h5>
                {!config.aiEnabled ? (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-500 text-sm italic">
                    AI Guidance is currently disabled by the administrator.
                  </div>
                ) : isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-slate-500 animate-pulse">Analyzing responses and tailoring support...</p>
                  </div>
                ) : (
                  <div className="prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">
                      {result?.aiSummary || "Complete the assessment to receive personalized guidance from our advisor."}
                    </div>
                  </div>
                )}
                
                <div className="mt-8 pt-8 border-t border-slate-100 flex gap-4">
                  <button 
                    onClick={resetAssessment}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl transition-all"
                  >
                    Retake Assessment
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-200 transition-all"
                  >
                    Save for Provider
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <span className="flex h-3 w-3 rounded-full bg-red-500 animate-pulse"></span>
                Emergency Resources for First Responders
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {resources.map((resource, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-slate-800">{resource.name}</h4>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        resource.type === 'responder-specific' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {resource.type === 'responder-specific' ? 'Responder Specific' : 'General'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">{resource.description}</p>
                    <a 
                      href={`tel:${resource.phone.replace(/[^0-9]/g, '')}`}
                      className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {resource.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-3 px-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium hidden sm:block">
            Feeling in crisis? Help is available 24/7.
          </p>
          <div className="flex gap-4 w-full sm:w-auto items-center">
            <span className="text-[10px] text-slate-300 font-mono">v1.2.0</span>
            <a 
              href="tel:988"
              className="flex-1 sm:flex-none text-center bg-red-600 text-white font-bold py-2 px-6 rounded-lg text-sm shadow-sm hover:bg-red-700"
            >
              Call 988
            </a>
            <a 
              href="sms:741741&body=BADGE"
              className="flex-1 sm:flex-none text-center bg-blue-600 text-white font-bold py-2 px-6 rounded-lg text-sm shadow-sm hover:bg-blue-700"
            >
              Text BADGE
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
