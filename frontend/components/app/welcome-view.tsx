import { PhoneIcon } from '@phosphor-icons/react/dist/ssr';
import { AvatarPreviewVideo } from '@/components/app/avatar-preview-video';
import type { AvatarPreview } from '@/lib/avatar-preview';

interface WelcomeViewProps {
  personaName: string;
  avatarPreview: AvatarPreview | null;
  startButtonText: string;
  onStartCall: () => void;
}

/**
 * Pre-call screen, styled like the call itself: the avatar's idle loop fills the
 * screen, with the same thin bar holding its name and a join button.
 */
export const WelcomeView = ({
  personaName,
  avatarPreview,
  startButtonText,
  onStartCall,
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  return (
    <div ref={ref} className="fixed inset-0 overflow-hidden bg-black text-white">
      <div className="absolute inset-0">
        {avatarPreview ? (
          <AvatarPreviewVideo preview={avatarPreview} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex size-32 items-center justify-center rounded-full bg-white/10 text-5xl font-semibold">
              {personaName.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex h-16 items-center bg-black/30 px-4 backdrop-blur-sm sm:px-6">
        <span className="hidden flex-1 truncate text-sm font-medium text-white/90 sm:block">
          {personaName}
        </span>

        <div className="flex flex-1 justify-center sm:flex-none">
          <button
            type="button"
            onClick={onStartCall}
            className="flex h-11 items-center gap-2 rounded-full bg-green-600 px-6 text-sm font-medium text-white transition-colors hover:bg-green-500 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
          >
            <PhoneIcon weight="fill" className="size-5" />
            {startButtonText}
          </button>
        </div>

        <span className="hidden flex-1 text-right text-xs text-white/60 sm:block">
          AI tutor · uses your microphone
        </span>
      </div>
    </div>
  );
};
