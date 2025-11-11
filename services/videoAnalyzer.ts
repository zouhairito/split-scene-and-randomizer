import { Clip, SpeakerType } from '../types';

// Helper to shuffle an array
const shuffle = <T,>(array: T[]): T[] => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};

export const analyzeVideo = (duration: number): Promise<{ clips: Clip[] }> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const allUnprocessedClips: (Omit<Clip, 'speaker'> & { voice: string })[] = [];
            let currentTime = 0;
            let clipIdCounter = 0;

            const narratorVoice = 'voice-primary';
            const otherVoices = ['voice-secondary-A', 'voice-secondary-B', 'voice-secondary-C'];

            // This pattern makes some clips longer than others, creating a more realistic feel.
            const speakerTurnPattern = [
                narratorVoice, otherVoices[0], 
                narratorVoice, otherVoices[1],
                narratorVoice, otherVoices[2],
                narratorVoice, otherVoices[0],
            ];
            let turnIndex = 0;

            while (currentTime < duration) {
                // Determine the speaker for this turn from the pattern
                const voice = speakerTurnPattern[turnIndex % speakerTurnPattern.length];
                turnIndex++;

                // Simulate realistic clip duration. Some clips can be longer.
                const isPrimaryVoice = voice === narratorVoice;
                const clipDuration = isPrimaryVoice 
                    ? 4 + Math.random() * 8 // 4-12 seconds
                    : 2 + Math.random() * 5; // 2-7 seconds
                
                const startTime = currentTime;
                let endTime = currentTime + clipDuration;

                if (endTime > duration) {
                    endTime = duration;
                }
                
                // Avoid creating tiny clips at the very end of the video
                if (endTime - startTime < 1.5) {
                    break;
                }

                allUnprocessedClips.push({
                    id: `clip-${clipIdCounter++}`,
                    startTime,
                    endTime,
                    voice,
                });

                currentTime = endTime;
            }
            
            if (allUnprocessedClips.length === 0) { 
                resolve({ clips: [] });
                return;
            }

            // Convert all generated clips into the final Clip type, marking them all as scenes.
            let allClips: Clip[] = allUnprocessedClips.map(clip => ({
                ...clip,
                speaker: SpeakerType.Narrator
            }));

            allClips = shuffle(allClips);

            resolve({ clips: allClips });

        }, 2000); // Simulate processing time
    });
};
