// Fix: Add DOM library to resolve TypeScript errors with browser APIs (document, alert, video properties).
/// <reference lib="dom" />

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { FileUploader } from './components/FileUploader';
import { VideoPlayer } from './components/VideoPlayer';
import { ClipList } from './components/ClipList';
import { Spinner } from './components/Spinner';
import { analyzeVideo } from './services/videoAnalyzer';
import { Clip } from './types';

// Let TypeScript know that JSZip and FFmpeg are available on the window object
declare global {
    interface Window {
        JSZip: any;
        FFmpeg: any;
    }
}

const App: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [clips, setClips] = useState<Clip[]>([]);
    const [currentClip, setCurrentClip] = useState<Clip | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [downloadProgress, setDownloadProgress] = useState<string>('');

    useEffect(() => {
        // Cleanup object URL
        return () => {
            if (videoUrl) {
                URL.revokeObjectURL(videoUrl);
            }
        };
    }, [videoUrl]);

    const handleFileSelect = (file: File) => {
        setVideoFile(file);
        setVideoUrl(URL.createObjectURL(file));
        setClips([]);
        setCurrentClip(null);
    };

    const handleAnalyze = async () => {
        if (!videoRef.current || !videoRef.current.duration) return;

        setIsProcessing(true);
        setCurrentClip(null);
        try {
            const { clips: newClips } = await analyzeVideo(videoRef.current.duration);
            setClips(newClips);
        } catch (error) {
            console.error("Failed to analyze video:", error);
            // Here you could set an error state and display a message to the user
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handlePlayClip = useCallback((clip: Clip) => {
        if (videoRef.current) {
            videoRef.current.currentTime = clip.startTime;
            videoRef.current.play();
            setCurrentClip(clip);
        }
    }, []);

    const handleDownload = async () => {
        if (!videoFile || clips.length === 0) return;
    
        setIsDownloading(true);
        setDownloadProgress('Initializing FFMpeg...');
    
        try {
            const { createFFmpeg, fetchFile } = window.FFmpeg;
            const ffmpeg = createFFmpeg({
                log: false,
                corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js',
            });
            
            await ffmpeg.load();
    
            setDownloadProgress('Loading video...');
            ffmpeg.FS('writeFile', videoFile.name, await fetchFile(videoFile));
    
            const zip = new window.JSZip();
            const scenesRandomizedFolder = zip.folder('scenes_randomized');
            const totalClips = clips.length;
            let processedClips = 0;

            for (let i = 0; i < clips.length; i++) {
                const clip = clips[i];
                const outputFilename = `scene_${i + 1}.mp4`;
                processedClips++;
                setDownloadProgress(`Processing clip ${processedClips}/${totalClips}...`);
                
                await ffmpeg.run('-i', videoFile.name, '-ss', clip.startTime.toFixed(3), '-to', clip.endTime.toFixed(3), '-c', 'copy', outputFilename);
                
                const data = ffmpeg.FS('readFile', outputFilename);
                scenesRandomizedFolder.file(outputFilename, data, { binary: true });
                ffmpeg.FS('unlink', outputFilename);
            }
    
            setDownloadProgress('Zipping clips...');
            const content = await zip.generateAsync({ type: "blob" });
            const url = URL.createObjectURL(content);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'video_clips.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
    
        } catch (error) {
            console.error("Failed to process and download clips:", error);
            alert("An error occurred while preparing your download. This can happen on some browsers or if the video file is very large. Please check the console for details.");
        } finally {
            setIsDownloading(false);
            setDownloadProgress('');
        }
    };

    const resetApp = () => {
        setVideoFile(null);
        if (videoUrl) {
            URL.revokeObjectURL(videoUrl);
        }
        setVideoUrl(null);
        setClips([]);
        setCurrentClip(null);
        setIsProcessing(false);
    };

    const hasClips = clips.length > 0;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col p-4 sm:p-6 lg:p-8 font-sans">
            <header className="w-full max-w-7xl mx-auto mb-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
                        Video Voice Splicer
                    </h1>
                    {videoFile && (
                        <button onClick={resetApp} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-semibold transition-colors duration-200">
                            Upload New Video
                        </button>
                    )}
                </div>
                <p className="text-gray-400 mt-2">
                    Upload a video, analyze it to find scenes, and download the randomized clips.
                </p>
            </header>

            <main className="w-full max-w-7xl mx-auto flex-grow">
                {!videoFile ? (
                    <FileUploader onFileSelect={handleFileSelect} />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-3">
                           <VideoPlayer ref={videoRef} src={videoUrl} currentClip={currentClip} onClipEnd={() => setCurrentClip(null)} />
                        </div>
                        
                        {!hasClips && (
                            <div className="lg:col-span-3 flex justify-center items-center my-4">
                               <button 
                                  onClick={handleAnalyze} 
                                  disabled={isProcessing}
                                  className="relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-gray-800 border-2 border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                   {isProcessing && <Spinner />}
                                   <span className={isProcessing ? 'ml-3' : ''}>
                                      {isProcessing ? 'Analyzing...' : 'Analyze Video'}
                                  </span>
                               </button>
                            </div>
                        )}
                        
                        {hasClips && (
                           <>
                                <div className="lg:col-span-3 flex justify-center items-center my-4">
                                <button 
                                    onClick={handleDownload}
                                    disabled={isDownloading}
                                    className="relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-green-600 border-2 border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isDownloading ? (
                                        <>
                                            <Spinner />
                                            <span className="ml-3">{downloadProgress}</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            Download Clips ZIP
                                        </>
                                    )}
                                </button>
                                </div>
                                <div className="lg:col-span-3">
                                    <div className="space-y-4">
                                        <h2 className="text-2xl font-semibold text-indigo-400">Scenes (Randomized)</h2>
                                        <ClipList clips={clips} onPlayClip={handlePlayClip} currentClip={currentClip} />
                                    </div>
                                </div>
                           </>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;