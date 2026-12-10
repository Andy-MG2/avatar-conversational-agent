import type { AvatarPreview } from '@/lib/avatar-preview';
import { cn } from '@/lib/shadcn/utils';

interface AvatarPreviewVideoProps {
  preview: AvatarPreview;
  className?: string;
}

/** The avatar's silent idle loop, shown before the live avatar video arrives. */
export function AvatarPreviewVideo({ preview, className }: AvatarPreviewVideoProps) {
  if (preview.idleVideoUrl) {
    return (
      <video
        src={preview.idleVideoUrl}
        poster={preview.imageUrl}
        autoPlay
        loop
        muted
        playsInline
        className={cn('block h-auto w-full object-cover', className)}
      />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={preview.imageUrl} alt="" className={cn('block h-auto w-full', className)} />;
}
