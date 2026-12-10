'use client';

import { type FormEvent, useState } from 'react';
import {
  VideoTrack,
  useAgent,
  useChat,
  useSessionContext,
  useSessionMessages,
  useVoiceAssistant,
} from '@livekit/components-react';
import {
  ChatCircleTextIcon,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  PaperPlaneRightIcon,
  PhoneDisconnectIcon,
} from '@phosphor-icons/react/dist/ssr';
import { AgentAudioVisualizerBar } from '@/components/agents-ui/agent-audio-visualizer-bar';
import { AgentChatTranscript } from '@/components/agents-ui/agent-chat-transcript';
import { AvatarPreviewVideo } from '@/components/app/avatar-preview-video';
import { SelfView } from '@/components/app/self-view';
import { useInputControls } from '@/hooks/agents-ui/use-agent-control-bar';
import { APP_CONFIG } from '@/lib/app-config';
import type { AvatarPreview } from '@/lib/avatar-preview';
import { cn } from '@/lib/shadcn/utils';

interface CallViewProps {
  personaName: string;
  avatarPreview: AvatarPreview | null;
}

const ROUND_BUTTON =
  'flex size-11 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none disabled:opacity-50';

/** Full-screen, video-call style view: avatar fills the screen, one thin control bar. */
export function CallView({ personaName, avatarPreview }: CallViewProps) {
  const session = useSessionContext();
  const agent = useAgent();
  const { videoTrack, audioTrack, state } = useVoiceAssistant();
  const { messages } = useSessionMessages(session);
  const { send } = useChat();
  const { microphoneToggle } = useInputControls({ saveUserChoices: true });
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const isAvatarLive = videoTrack !== undefined;
  const isReady = avatarPreview ? isAvatarLive : agent.isConnected;
  const isMuted = !microphoneToggle.enabled;

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    await send(text);
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-black text-white">
      {/* Stage: live avatar, its idle loop while connecting, or a visualizer if voice-only */}
      <div className="absolute inset-0">
        {isAvatarLive ? (
          <VideoTrack trackRef={videoTrack} className="h-full w-full object-cover" />
        ) : avatarPreview ? (
          <AvatarPreviewVideo preview={avatarPreview} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <AgentAudioVisualizerBar
              size="lg"
              state={state}
              audioTrack={audioTrack}
              className="text-white"
            />
          </div>
        )}
      </div>

      {/* Connecting status */}
      {!isReady && (
        <div className="absolute inset-x-0 top-6 flex justify-center">
          <span className="rounded-full bg-black/50 px-4 py-1.5 text-sm text-white/90 backdrop-blur-sm">
            Connecting to {personaName}…
          </span>
        </div>
      )}

      {/* Chat panel */}
      {isChatOpen && (
        <aside className="absolute top-0 right-0 bottom-16 flex w-full flex-col bg-black/70 backdrop-blur-md sm:w-96">
          <div className="border-b border-white/10 px-4 py-3 text-sm font-medium">Chat</div>
          <AgentChatTranscript
            agentState={agent.state}
            messages={messages}
            className="min-h-0 flex-1 **:data-[slot=message-scroller-content]:p-4"
          />
          <form onSubmit={handleSend} className="flex gap-2 border-t border-white/10 p-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${personaName}…`}
              aria-label="Message"
              className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/50 focus:ring-1 focus:ring-white/40 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim()}
              className={cn(ROUND_BUTTON, 'size-9 bg-white/15 hover:bg-white/25')}
            >
              <PaperPlaneRightIcon weight="fill" className="size-4" />
            </button>
          </form>
        </aside>
      )}

      {/* Thin control bar */}
      <div className="absolute inset-x-0 bottom-0 flex h-16 items-center bg-black/30 px-4 backdrop-blur-sm sm:px-6">
        <span className="hidden flex-1 truncate text-sm font-medium text-white/90 sm:block">
          {personaName}
        </span>

        <div className="flex flex-1 items-center justify-center gap-3 sm:flex-none">
          <button
            type="button"
            onClick={() => microphoneToggle.toggle()}
            disabled={microphoneToggle.pending}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            aria-pressed={isMuted}
            className={cn(
              ROUND_BUTTON,
              isMuted ? 'bg-white text-black hover:bg-white/90' : 'bg-white/15 hover:bg-white/25'
            )}
          >
            {isMuted ? (
              <MicrophoneSlashIcon weight="fill" className="size-5" />
            ) : (
              <MicrophoneIcon weight="fill" className="size-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsChatOpen((open) => !open)}
            aria-label={isChatOpen ? 'Close chat' : 'Open chat'}
            aria-pressed={isChatOpen}
            className={cn(
              ROUND_BUTTON,
              isChatOpen ? 'bg-white text-black hover:bg-white/90' : 'bg-white/15 hover:bg-white/25'
            )}
          >
            <ChatCircleTextIcon weight="fill" className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => session.end()}
            aria-label="End call"
            className={cn(ROUND_BUTTON, 'w-14 bg-red-600 hover:bg-red-500')}
          >
            <PhoneDisconnectIcon weight="fill" className="size-5" />
          </button>
        </div>

        {/* keeps the buttons centred; the self-view sits over this corner */}
        <span className="hidden flex-1 sm:block" />
      </div>

      {/* Self-view (demo only, local preview, never sent to the agent) */}
      {APP_CONFIG.showSelfView && (
        <SelfView
          className={cn(
            'absolute right-4 bottom-4 aspect-video w-36 transition-[right] sm:w-56',
            // move left of the chat panel while it's open (hidden on narrow screens)
            isChatOpen && 'hidden sm:right-[25rem] sm:block'
          )}
        />
      )}
    </div>
  );
}
