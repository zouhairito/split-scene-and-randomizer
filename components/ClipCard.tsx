import React from 'react';
import { Clip, SpeakerType } from '../types';

interface ClipCardProps {
    clip: Clip;
    onPlay: () => void;
    isPlaying: boolean;
}

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const ClipCard: React.FC<ClipCardProps> = ({ clip, onPlay, isPlaying }) => {
    const isNarrator = clip.speaker === SpeakerType.Narrator;

    const baseClasses = "rounded-lg p-3 cursor-pointer transition-all duration-200 shadow-md flex items-center space-x-3 transform hover:-translate-y-1";
    const colorClasses = isNarrator
        ? "bg-indigo-900/50 hover:bg-indigo-800/60 border-indigo-700"
        : "bg-teal-900/50 hover:bg-teal-800/60 border-teal-700";
    const playingClasses = isPlaying 
        ? (isNarrator ? "ring-2 ring-indigo-400" : "ring-2 ring-teal-400")
        : "border";

    return (
        <div className={`${baseClasses} ${colorClasses} ${playingClasses}`} onClick={onPlay}>
            <div className="flex-shrink-0">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isNarrator ? 'bg-indigo-800' : 'bg-teal-800'}`}>
                    {isPlaying ? (
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v4a1 1 0 11-2 0V8z" clipRule="evenodd"></path></svg>
                    ) : (
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg>
                    )}
                </div>
            </div>
            <div className="flex-grow">
                <p className="font-semibold text-white">
                    {isNarrator ? 'Scene' : 'Speaker Clip'}
                </p>
                <p className="text-sm text-gray-400">
                    {`${formatTime(clip.startTime)} - ${formatTime(clip.endTime)}`}
                </p>
            </div>
        </div>
    );
};