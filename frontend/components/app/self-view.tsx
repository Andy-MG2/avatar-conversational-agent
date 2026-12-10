'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/shadcn/utils';

/**
 * Local webcam preview for demo recordings. The stream is only shown on this screen:
 * it is never published to the LiveKit room, so the agent never receives it.
 */
export function SelfView({ className }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { width: 640, height: 360 }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  if (failed) return null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg bg-neutral-900 shadow-xl ring-1 ring-white/20',
        className
      )}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="h-full w-full -scale-x-100 object-cover"
      />
    </div>
  );
}
