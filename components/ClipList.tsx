import React from 'react';
import { Clip } from '../types';
import { ClipCard } from './ClipCard';

interface ClipListProps {
    clips: Clip[];
    onPlayClip: (clip: Clip) => void;
    currentClip: Clip | null;
}

export const ClipList: React.FC<ClipListProps> = ({ clips, onPlayClip, currentClip }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {clips.map(clip => (
                <ClipCard
                    key={clip.id}
                    clip={clip}
                    onPlay={() => onPlayClip(clip)}
                    isPlaying={currentClip?.id === clip.id}
                />
            ))}
        </div>
    );
};