import React, { useState } from 'react';
import { Target, Zap, Terminal, BarChart3, Users, ChevronRight, ChevronLeft, X, Sparkles, CheckCircle2 } from 'lucide-react';

const steps = [
  {
    icon: Target,
    title: 'Intelligent Intake',
    description: 'Upload your rough concept notes, PDFs, or Docx files. Our Local AI Engine automatically extracts technical requirements and generates actionable tasks.',
    color: 'text-blue-500',
    bg: 'bg-blue-50'
  },
  {
    icon: Zap,
    title: 'Agile Performance',
    description: 'Organize generated tasks into Agile Sprints. Track velocity, manage backlogs, and keep your software development lifecycle moving at top speed.',
    color: 'text-amber-500',
    bg: 'bg-amber-50'
  },
  {
    icon: Users,
    title: 'Team Central',
    description: 'Allocate top talent seamlessly. View skill matrices, track availability visually, and ensure no team member is over-capacity.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50'
  },
  {
    icon: Terminal,
    title: 'DevOps Hub',
    description: 'Link your GitHub or GitLab repositories. Connect commits directly to tasks and monitor CI/CD deployment pipelines automatically.',
    color: 'text-indigo-500',
    bg: 'bg-indigo-50'
  },
  {
    icon: BarChart3,
    title: 'Financial Intelligence',
    description: 'Translate logged hours into client invoices instantly. Track project profitability and catch budget overruns before they happen.',
    color: 'text-purple-500',
    bg: 'bg-purple-50'
  }
];

const GuidedWalkthrough = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const nextStep = () => {
    if (currentStep < steps.length - 1) setCurrentStep(c => c + 1);
    else onClose();
  };
  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(c => c - 1);
  };

  const StepIcon = steps[currentStep].icon;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-[200] p-4 animate-in fade-in duration-300">
      <div className="bg-white max-w-2xl w-full rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 transform scale-100">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full flex h-1.5 bg-slate-100">
          {steps.map((_, idx) => (
            <div 
              key={idx} 
              className={`flex-1 transition-all duration-500 ${idx <= currentStep ? 'bg-indigo-600' : 'bg-transparent'}`}
            ></div>
          ))}
        </div>

        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col md:flex-row">
          {/* Visual Side */}
          <div className={`w-full md:w-2/5 p-12 flex flex-col items-center justify-center transition-colors duration-700 ${steps[currentStep].bg}`}>
            <div className={`w-24 h-24 rounded-3xl bg-white shadow-xl flex items-center justify-center mb-6 animate-bounce-slow ${steps[currentStep].color}`}>
              <StepIcon className="w-12 h-12" />
            </div>
            <div className="flex space-x-2 mt-4">
              {steps.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-6 bg-slate-800' : 'bg-slate-300'}`}
                ></div>
              ))}
            </div>
          </div>

          {/* Content Side */}
          <div className="w-full md:w-3/5 p-12 flex flex-col justify-center bg-white relative">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3">
              Step {currentStep + 1} of {steps.length}
            </h4>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-4 leading-tight">
              {steps[currentStep].title}
            </h2>
            <p className="text-slate-500 font-medium leading-relaxed mb-10 text-sm">
              {steps[currentStep].description}
            </p>

            <div className="flex items-center justify-between mt-auto">
              {currentStep > 0 ? (
                <button 
                  onClick={prevStep}
                  className="px-6 py-3 font-bold text-sm text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Back
                </button>
              ) : <div></div>}

              <button 
                onClick={nextStep}
                className="flex items-center px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                {currentStep === steps.length - 1 ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-3" /> Finish Tour
                  </>
                ) : (
                  <>
                    Next Module <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default GuidedWalkthrough;
