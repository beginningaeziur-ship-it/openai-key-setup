import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useVoiceSettings } from '@/contexts/VoiceSettingsContext';

export interface TourStep {
  id: string;
  title: string;
  content: string;
  highlight?: string; // CSS selector for element to highlight
  position?: 'center' | 'top' | 'bottom';
  voiceText?: string; // Text for SAI to speak
}

export interface TourConfig {
  id: string;
  title: string;
  steps: TourStep[];
}

interface GuidedTourProps {
  tour: TourConfig;
  onComplete: () => void;
  onSkip?: () => void;
  saiName?: string;
}

const TOUR_STORAGE_KEY = 'sai_tours_completed';

// Get completed tours from localStorage
export function getCompletedTours(): string[] {
  try {
    const stored = localStorage.getItem(TOUR_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Mark a tour as completed
export function markTourCompleted(tourId: string): void {
  const completed = getCompletedTours();
  if (!completed.includes(tourId)) {
    completed.push(tourId);
    localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(completed));
  }
}

// Check if a tour has been completed
export function isTourCompleted(tourId: string): boolean {
  return getCompletedTours().includes(tourId);
}

// Reset all tours (for testing or settings)
export function resetAllTours(): void {
  localStorage.removeItem(TOUR_STORAGE_KEY);
}

export function GuidedTour({ tour, onComplete, onSkip, saiName = 'SAI' }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const { speak, voiceEnabled } = useVoiceSettings();

  const step = tour.steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tour.steps.length - 1;

  // Speak the current step's content
  useEffect(() => {
    if (voiceEnabled && step.voiceText) {
      speak(step.voiceText);
    }
  }, [currentStep, step.voiceText, voiceEnabled, speak]);

  const handleNext = useCallback(() => {
    if (isLastStep) {
      markTourCompleted(tour.id);
      setIsVisible(false);
      onComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  }, [isLastStep, tour.id, onComplete]);

  const handlePrevious = useCallback(() => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1);
    }
  }, [isFirstStep]);

  const handleSkip = useCallback(() => {
    markTourCompleted(tour.id);
    setIsVisible(false);
    onSkip?.();
  }, [tour.id, onSkip]);

  const handleThreeChoice = useCallback((choice: string) => {
    if (choice === 'gentle') {
      // Stay on current step, maybe repeat explanation
      if (voiceEnabled && step.voiceText) {
        speak(step.voiceText);
      }
    } else if (choice === 'standard') {
      handleNext();
    } else if (choice === 'challenge') {
      // Skip to end
      markTourCompleted(tour.id);
      setIsVisible(false);
      onComplete();
    }
  }, [handleNext, tour.id, onComplete, voiceEnabled, step.voiceText, speak]);

  if (!isVisible) return null;

  return (
    <Dialog open={isVisible} onOpenChange={(open) => { if (!open) handleSkip(); }}>
      <DialogContent className="sai-accessible sai-modal bg-background text-foreground" overlayClassName="sai-modal-overlay">
        <div className="pr-12">
          <p className="text-base text-muted-foreground">{saiName} — Step {currentStep + 1} of {tour.steps.length}</p>
          <DialogTitle className="text-2xl mt-2">{step.title}</DialogTitle>
        </div>
        <DialogDescription className="text-base text-muted-foreground">{step.content}</DialogDescription>
        <div className="flex flex-col gap-3">
          <Button variant="outline" className="h-auto min-h-[48px] whitespace-normal text-lg" onClick={() => handleThreeChoice('gentle')}>Explain again</Button>
          <Button className="h-auto min-h-[48px] whitespace-normal text-lg" onClick={handleNext}>{isLastStep ? 'Finish' : 'Next'}</Button>
          <Button variant="outline" className="h-auto min-h-[48px] whitespace-normal text-lg" onClick={handleSkip}>Skip tour</Button>
          {!isFirstStep && <Button variant="ghost" className="min-h-[48px] text-lg" onClick={handlePrevious}>Back</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
