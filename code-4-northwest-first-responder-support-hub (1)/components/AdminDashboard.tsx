
import React, { useState } from 'react';
import { Question, Resource, UrgencyResponse, AppConfig } from '../types';
import { storageService } from '../services/storageService';

interface AdminDashboardProps {
  onClose: () => void;
  onDataUpdate: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose, onDataUpdate }) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'resources' | 'urgency' | 'settings'>('questions');
  const [questions, setQuestions] = useState<Question[]>(storageService.getQuestions());
  const [resources, setResources] = useState<Resource[]>(storageService.getResources());
  const [urgencyResponses, setUrgencyResponses] = useState<UrgencyResponse[]>(storageService.getUrgencyResponses());
  const [config, setConfig] = useState<AppConfig>(storageService.getConfig());

  const handleSaveQuestions = (newQuestions: Question[]) => {
    storageService.saveQuestions(newQuestions);
    setQuestions(newQuestions);
    onDataUpdate();
  };

  const handleSaveResources = (newResources: Resource[]) => {
    storageService.saveResources(newResources);
    setResources(newResources);
    onDataUpdate();
  };

  const handleSaveUrgencyResponses = (newResponses: UrgencyResponse[]) => {
    storageService.saveUrgencyResponses(newResponses);
    setUrgencyResponses(newResponses);
    onDataUpdate();
  };

  const handleSaveConfig = (newConfig: AppConfig) => {
    storageService.saveConfig(newConfig);
    setConfig(newConfig);
    onDataUpdate();
  };

  const deleteQuestion = (id: number) => {
    if (confirm('Are you sure you want to delete this question?')) {
      handleSaveQuestions(questions.filter(q => q.id !== id));
    }
  };

  const deleteResource = (name: string) => {
    if (confirm('Delete this resource?')) {
      handleSaveResources(resources.filter(r => r.name !== name));
    }
  };

  const resetToDefaults = () => {
    if (confirm('This will wipe all custom changes and restore defaults. Continue?')) {
      storageService.resetAll();
      setQuestions(storageService.getQuestions());
      setResources(storageService.getResources());
      setUrgencyResponses(storageService.getUrgencyResponses());
      setConfig(storageService.getConfig());
      onDataUpdate();
      alert('Restored to defaults.');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 border border-slate-200 animate-in zoom-in-95 duration-200 max-h-[85vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-20 pb-4 border-b">
        <h2 className="text-2xl font-bold text-slate-800">Admin Module</h2>
        <div className="flex gap-2">
          <button 
            onClick={resetToDefaults}
            className="text-xs text-red-600 font-bold px-3 py-1 border border-red-200 rounded hover:bg-red-50 transition-colors"
          >
            Reset Defaults
          </button>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 sticky top-[80px] bg-white z-10 py-2">
        <button 
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'questions' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          Assessment Questions
        </button>
        <button 
          onClick={() => setActiveTab('resources')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'resources' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          Emergency Resources
        </button>
        <button 
          onClick={() => setActiveTab('urgency')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'urgency' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          Urgency Settings
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          App Settings
        </button>
      </div>

      {activeTab === 'questions' && (
        <div className="space-y-4">
          <button 
            onClick={() => {
              const newQ: Question = {
                id: Date.now(),
                category: 'General',
                text: 'New Question Text',
                options: [
                  { label: 'Not at all', value: 0 },
                  { label: 'Moderately', value: 2 },
                  { label: 'Critically', value: 5, critical: true }
                ]
              };
              handleSaveQuestions([...questions, newQ]);
            }}
            className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold hover:border-blue-400 hover:text-blue-500 transition-all bg-white"
          >
            + Add New Question
          </button>
          {questions.map((q) => (
            <div key={q.id} className="p-5 border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
              <div className="flex justify-between items-start gap-4 mb-4">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Question Text</label>
                  <input 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-medium text-slate-800 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
                    value={q.text}
                    onChange={(e) => handleSaveQuestions(questions.map(item => item.id === q.id ? {...item, text: e.target.value} : item))}
                  />
                </div>
                <button onClick={() => deleteQuestion(q.id)} className="text-red-400 hover:text-red-600 mt-6 p-1 hover:bg-red-50 rounded-lg transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                <input 
                  className="text-xs text-blue-600 font-bold bg-white border border-slate-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                  value={q.category}
                  onChange={(e) => handleSaveQuestions(questions.map(item => item.id === q.id ? {...item, category: e.target.value} : item))}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Answer Options & Scores</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                      <input 
                        className="flex-1 text-sm text-slate-700 focus:outline-none bg-white px-1" 
                        value={opt.label} 
                        onChange={(e) => {
                          const newOpts = [...q.options];
                          newOpts[oIdx].label = e.target.value;
                          handleSaveQuestions(questions.map(item => item.id === q.id ? {...item, options: newOpts} : item));
                        }}
                      />
                      <input 
                        type="number" 
                        className="w-12 text-sm text-slate-900 font-bold focus:outline-none bg-slate-50 border border-slate-200 rounded px-1 text-center" 
                        value={opt.value} 
                        onChange={(e) => {
                          const newOpts = [...q.options];
                          newOpts[oIdx].value = parseInt(e.target.value) || 0;
                          handleSaveQuestions(questions.map(item => item.id === q.id ? {...item, options: newOpts} : item));
                        }}
                      />
                      <button 
                        onClick={() => {
                          const newOpts = [...q.options];
                          newOpts[oIdx].critical = !newOpts[oIdx].critical;
                          handleSaveQuestions(questions.map(item => item.id === q.id ? {...item, options: newOpts} : item));
                        }}
                        className={`p-1 rounded transition-colors ${opt.critical ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'}`}
                        title="Mark as Critical Flag"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="space-y-4">
          <button 
            onClick={() => {
              const newR: Resource = {
                name: 'New Resource',
                phone: '000-000-0000',
                description: 'Description here',
                type: 'global'
              };
              handleSaveResources([...resources, newR]);
            }}
            className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold hover:border-blue-400 hover:text-blue-500 transition-all bg-white"
          >
            + Add New Resource
          </button>
          {resources.map((r, idx) => (
            <div key={idx} className="p-5 border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
              <div className="flex justify-between items-start gap-4 mb-4">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Resource Name</label>
                  <input 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-bold text-slate-800 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={r.name}
                    onChange={(e) => handleSaveResources(resources.map((item, i) => i === idx ? {...item, name: e.target.value} : item))}
                  />
                </div>
                <button onClick={() => deleteResource(r.name)} className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded-lg transition-colors mt-6">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone / Contact</label>
                  <input 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-blue-600 font-medium w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={r.phone}
                    onChange={(e) => handleSaveResources(resources.map((item, i) => i === idx ? {...item, phone: e.target.value} : item))}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Resource Type</label>
                  <select 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={r.type}
                    onChange={(e) => handleSaveResources(resources.map((item, i) => i === idx ? {...item, type: e.target.value as any} : item))}
                  >
                    <option value="global">Global Resource</option>
                    <option value="responder-specific">Responder Specific</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                <textarea 
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-600 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm resize-none"
                  value={r.description}
                  onChange={(e) => handleSaveResources(resources.map((item, i) => i === idx ? {...item, description: e.target.value} : item))}
                  rows={3}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'urgency' && (
        <div className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-4 flex justify-between items-center">
            <p className="text-sm text-blue-800">
              Configure the automated messages and recommended actions shown to users based on their assessment results.
            </p>
            <button 
              onClick={() => {
                const newUrgency: UrgencyResponse = {
                  urgency: 'NEW LEVEL',
                  minScore: 0,
                  message: 'Custom message for this level',
                  recommendedAction: 'Recommended action'
                };
                handleSaveUrgencyResponses([...urgencyResponses, newUrgency]);
              }}
              className="bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap ml-4"
            >
              + Add Level
            </button>
          </div>
          {urgencyResponses.sort((a,b) => b.minScore - a.minScore).map((resp, idx) => (
            <div key={idx} className="p-5 border border-slate-200 rounded-xl bg-slate-50 shadow-sm relative group">
              <button 
                onClick={() => {
                  if (confirm(`Delete the "${resp.urgency}" urgency level?`)) {
                    handleSaveUrgencyResponses(urgencyResponses.filter((_, i) => i !== idx));
                  }
                }}
                className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Level Name</label>
                  <div className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full shrink-0 ${
                      resp.minScore >= 20 ? 'bg-red-500' :
                      resp.minScore >= 15 ? 'bg-orange-500' :
                      resp.minScore >= 8 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}></span>
                    <input 
                      className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-bold text-slate-800 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                      value={resp.urgency}
                      onChange={(e) => handleSaveUrgencyResponses(urgencyResponses.map((item, i) => i === idx ? {...item, urgency: e.target.value.toUpperCase()} : item))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Min Score Threshold</label>
                  <input 
                    type="number"
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-bold text-slate-800 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={resp.minScore}
                    onChange={(e) => handleSaveUrgencyResponses(urgencyResponses.map((item, i) => i === idx ? {...item, minScore: parseInt(e.target.value) || 0} : item))}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Users will see this if their score is ≥ {resp.minScore}.</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status Message</label>
                  <textarea 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm resize-none"
                    value={resp.message}
                    onChange={(e) => handleSaveUrgencyResponses(urgencyResponses.map((item, i) => i === idx ? {...item, message: e.target.value} : item))}
                    rows={2}
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Recommended Action</label>
                  <textarea 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm resize-none"
                    value={resp.recommendedAction}
                    onChange={(e) => handleSaveUrgencyResponses(urgencyResponses.map((item, i) => i === idx ? {...item, recommendedAction: e.target.value} : item))}
                    rows={2}
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Link to Resource (Optional)</label>
                  <select 
                    className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={resp.resourceName || ''}
                    onChange={(e) => handleSaveUrgencyResponses(urgencyResponses.map((item, i) => i === idx ? {...item, resourceName: e.target.value || undefined} : item))}
                  >
                    <option value="">No Resource Linked</option>
                    {resources.map((r, rIdx) => (
                      <option key={rIdx} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {activeTab === 'settings' && (
        <div className="space-y-8">
          {/* Analytics Section */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Confidential Analytics</h3>
            <div className="flex items-center gap-6">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <span className="block text-3xl font-bold">{config.assessmentCount}</span>
                <span className="text-[10px] text-slate-500 uppercase font-bold">Total Assessments</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                This count tracks how many times the assessment has been completed. Individual results and answers are never stored.
              </p>
            </div>
          </div>

          {/* Branding Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b pb-2">App Branding</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">App Name</label>
                <input 
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-bold text-slate-800 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                  value={config.appName}
                  onChange={(e) => handleSaveConfig({...config, appName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">App Description</label>
                <textarea 
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-600 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm resize-none"
                  value={config.appDescription}
                  onChange={(e) => handleSaveConfig({...config, appDescription: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Access Control Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b pb-2">Access Control</h3>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Admin Dashboard PIN</label>
              <input 
                type="password"
                maxLength={4}
                className="bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-800 w-32 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                value={config.adminPin}
                onChange={(e) => handleSaveConfig({...config, adminPin: e.target.value.replace(/[^0-9]/g, '')})}
              />
              <p className="text-[10px] text-slate-400 mt-1">4-digit numeric PIN required to open this dashboard.</p>
            </div>
          </div>

          {/* AI Controls Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-slate-800">AI Guidance Controls</h3>
              <button 
                onClick={() => handleSaveConfig({...config, aiEnabled: !config.aiEnabled})}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                  config.aiEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {config.aiEnabled ? 'AI Enabled' : 'AI Disabled'}
              </button>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">AI System Prompt (Instructions)</label>
              <textarea 
                className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-600 w-full focus:ring-2 focus:ring-blue-500 outline-none shadow-sm resize-none"
                value={config.aiSystemPrompt}
                onChange={(e) => handleSaveConfig({...config, aiSystemPrompt: e.target.value})}
                rows={10}
                disabled={!config.aiEnabled}
              />
              <p className="text-[10px] text-slate-400 mt-1">These instructions define how the AI advisor behaves and what advice it prioritizes.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
