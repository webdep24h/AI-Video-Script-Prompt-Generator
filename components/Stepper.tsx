import React from 'react';

type Step = 'idea' | 'script' | 'json' | 'video';

interface StepperProps {
  currentStep: Step;
}

const steps = [
  { id: 'script', name: '1. Create Script' },
  { id: 'json', name: '2. Create Prompt JSON' },
  { id: 'video', name: '3. Create Video' },
];

const getStepIndex = (step: Step): number => {
    switch(step) {
        case 'idea':
        case 'script':
            return 0;
        case 'json':
            return 1;
        case 'video':
            return 2;
        default:
            return 0;
    }
}

const Stepper: React.FC<StepperProps> = ({ currentStep }) => {
  const activeIndex = getStepIndex(currentStep);

  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center justify-center">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
            {stepIdx < activeIndex ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-blue-600" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                  </svg>
                </div>
              </>
            ) : stepIdx === activeIndex ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-gray-700" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-600 bg-gray-800" aria-current="step">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" aria-hidden="true" />
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-gray-700" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-600 bg-gray-800">
                </div>
              </>
            )}
             <span className="absolute top-10 w-max text-center text-xs text-gray-400">{step.name}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Stepper;
