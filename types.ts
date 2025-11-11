export enum SpeakerType {
    Narrator = 'narrator',
    Speaker = 'speaker',
}

export interface Clip {
    id: string;
    startTime: number;
    endTime: number;
    speaker: SpeakerType;
}