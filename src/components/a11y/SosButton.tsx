import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { SOS_EVENT } from '@/hooks/useGlobalA11yShortcuts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface SosButtonProps {
  /** Second of the exactly-two crisis options. Defaults to the safety plan page. */
  onSafetyPlan?: () => void;
  /** Optional extra content rendered inside the dialog above the options. */
  children?: ReactNode;
}

/**
 * Persistent emergency control.
 * Rendered last in the DOM so it is the final element in tab order,
 * fixed to the bottom of the viewport, above everything else.
 * Crisis mode always offers exactly two options — never three.
 */
export function SosButton({ onSafetyPlan, children }: SosButtonProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = document.createElement('div');
    host.className = 'sai-accessible';
    document.body.appendChild(host);
    setPortal(host);
    return () => host.remove();
  }, []);

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener(SOS_EVENT, handler);
    return () => document.removeEventListener(SOS_EVENT, handler);
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
  };


  return (
    <>
      {portal && createPortal(<Button
          ref={triggerRef}
          type="button"
          role="button"
          tabIndex={0}
          aria-label="Emergency SOS - get help now"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          variant="destructive"
          className="sai-emergency inset-x-0 h-16 w-full rounded-none text-lg font-bold"
        >
          SOS
        </Button>, portal)}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          hideClose
          overlayClassName="sai-modal-overlay"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            triggerRef.current?.focus();
          }}
          className="sai-accessible sai-modal bg-background text-foreground border-border"
        >
          <DialogHeader>
            <DialogTitle className="text-2xl">You're not alone.</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              Choose one.
            </DialogDescription>
          </DialogHeader>
          {children}
          <div className="flex flex-col gap-3 mt-2">
            <Button asChild variant="destructive" className="min-h-[64px] whitespace-normal text-lg"><a
              href="tel:988"
              aria-label="Talk to a crisis counselor, call 988"
            >
              Talk to a crisis counselor (988)
            </a></Button>
            <Button
              type="button"
              aria-label="Build an immediate safety plan"
              onClick={() => {
                handleOpenChange(false);
                if (onSafetyPlan) onSafetyPlan();
                else navigate('/onboarding/safety-plan');
              }}
              className="min-h-[64px] whitespace-normal text-lg"
            >
              Build an immediate safety plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
