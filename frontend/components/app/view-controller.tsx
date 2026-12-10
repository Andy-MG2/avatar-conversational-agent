'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useSessionContext } from '@livekit/components-react';
import { CallView } from '@/components/app/call-view';
import { WelcomeView } from '@/components/app/welcome-view';
import type { AvatarPreview } from '@/lib/avatar-preview';

const MotionWelcomeView = motion.create(WelcomeView);

const VIEW_MOTION_PROPS = {
  variants: {
    visible: {
      opacity: 1,
    },
    hidden: {
      opacity: 0,
    },
  },
  initial: 'hidden',
  animate: 'visible',
  exit: 'hidden',
  transition: {
    duration: 0.5,
    ease: 'linear',
  },
};

interface ViewControllerProps {
  personaName: string;
  avatarPreview: AvatarPreview | null;
}

export function ViewController({ personaName, avatarPreview }: ViewControllerProps) {
  const { isConnected, start } = useSessionContext();

  return (
    <AnimatePresence mode="wait">
      {/* Welcome view */}
      {!isConnected && (
        <MotionWelcomeView
          key="welcome"
          {...VIEW_MOTION_PROPS}
          personaName={personaName}
          avatarPreview={avatarPreview}
          startButtonText="Join call"
          onStartCall={start}
        />
      )}
      {/* Call view */}
      {isConnected && (
        <motion.div key="call-view" {...VIEW_MOTION_PROPS}>
          <CallView personaName={personaName} avatarPreview={avatarPreview} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
