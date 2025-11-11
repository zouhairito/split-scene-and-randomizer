// Fix: Add DOM library to resolve TypeScript errors with HTMLVideoElement properties.
/// <reference lib="dom" />

import React, { forwardRef, useEffect } from 'react';
import { Clip } from '../types';

interface VideoPlayerProps {
    src: string | null;
    currentClip: Clip | null;
    onClipEnd: () => void;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
    ({ src, currentClip, onClipEnd }, ref) => {
        useEffect(() => {
            const videoElement = (ref as React.RefObject<HTMLVideoElement>).current;
            if (!videoElement || !currentClip) return;

            const handleTimeUpdate = () => {
                if (videoElement.currentTime >= currentClip.endTime) {
                    videoElement.pause();
                    onClipEnd();
                }
            };
            
            videoElement.addEventListener('timeupdate', handleTimeUpdate);
            
            return () => {
                videoElement.removeEventListener('timeupdate', handleTimeUpdate);
            };
        }, [currentClip, ref, onClipEnd]);

        return (
            <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
                {src && (
                    <video
                        ref={ref}
                        src={src}
                        controls
                        className="w-full h-full"
                    />
                )}
            </div>
        );
    }
);

VideoPlayer.displayName = 'VideoPlayer';