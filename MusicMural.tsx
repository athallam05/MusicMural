"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";

const ConnectIcons = () => {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm0 18c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6zm0-10c-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4z" />
    </svg>
  );
};

const PlayerControls: React.FC<{
    isPlaying: boolean;
    onPlayPause: () => void;
  }> = React.memo(({ isPlaying, onPlayPause }) => {
    return(
    <div className="flex items-center justify-center gap-6 mb-8">
      <button
        className="bg-gradient-to-r p-8 from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-full shadow-lg transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 flex items-center justify-center tempo-transition cursor-pointer"
        onClick={onPlayPause}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" className="flex-shrink-0 tempo-responsive">
            <rect
              x="8"
              y="6"
              width="3"
              height="12"
              rx="1"
              fill="currentColor"
            />
            <rect
              x="13"
              y="6"
              width="3"
              height="12"
              rx="1"
              fill="currentColor"
            />
          </svg>
        ) : (
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" className="flex-shrink-0 tempo-responsive">
            <polygon points="8,6 18,12 8,18" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
  });

const MusicMural = () => {
  const [showUploadPage, setShowUploadPage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [trackTitle, setTrackTitle] = useState<string>("Track Title");
  const [artistName, setArtistName] = useState<string>("Artist Name");
  const [albumArt, setAlbumArt] = useState<string>("");
  const [serviceDescription, setServiceDescription] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationIdRef = useRef<number>(0);
  const [energyLevel, setEnergyLevel] = useState(0);
  const particles = useRef<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    life: number;
    shape: "circle" | "square" | "triangle";
  }>>([]);
  const frameCount = useRef(0);
  const [tempo, setTempo] = useState(0);
  const lastBeatTimes = useRef<number[]>([]);
  const lastPeak = useRef(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showStreamingPage, setShowStreamingPage] = useState(false);
  const [connectingService, setConnectingService] = useState<string | null>(null);
  const [connectedService, setConnectedService] = useState<string | null>(null);
  const [isMusicReady, setIsMusicReady] = useState(false);
  const [showLoadingTransition, setShowLoadingTransition] = useState(false);
  
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const bassOscRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const bassGainRef = useRef<GainNode | null>(null);

  // Add a ref to track if we're currently processing play/pause to prevent race conditions
  const isProcessingPlayPause = useRef(false);

  useEffect(() => {
    if (connectingService) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [connectingService]);

  useEffect(() => {
    if (tempo > 0) {
      const beatDuration = 60000 / tempo;
      const animationDuration = beatDuration / 1000;
      
      document.documentElement.style.setProperty('--tempo-duration', `${animationDuration}s`);
      document.documentElement.style.setProperty('--tempo-duration-fast', `${animationDuration * 0.5}s`);
      document.documentElement.style.setProperty('--tempo-duration-slow', `${animationDuration * 2}s`);
      document.documentElement.style.setProperty('--tempo-delay', `${animationDuration * 0.25}s`);
      
      document.body.classList.add('tempo-active');
    } else {
      document.documentElement.style.setProperty('--tempo-duration', '1s');
      document.documentElement.style.setProperty('--tempo-duration-fast', '0.5s');
      document.documentElement.style.setProperty('--tempo-duration-slow', '2s');
      document.documentElement.style.setProperty('--tempo-delay', '0.25s');
      document.body.classList.remove('tempo-active');
    }
  }, [tempo]);

  const streamingServices = [
    {
      name: "Spotify",
      icon: <ConnectIcons />,
      description: "Connected to your Spotify account",
      fakeTrack: "Blinding Lights",
      fakeArtist: "The Weeknd",
      status: "Connected to your Discover Weekly",
      albumArt:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Apple Music",
      icon: <ConnectIcons />,
      description: "Connected to your Apple Music account",
      fakeTrack: "Anti-Hero",
      fakeArtist: "Taylor Swift",
      status: "Playing from your Library",
      albumArt:
        "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "SoundCloud",
      icon: <ConnectIcons />,
      description: "Connected to your SoundCloud account",
      fakeTrack: "Midnight City",
      fakeArtist: "M83",
      status: "Streaming from your Likes",
      albumArt:
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "YouTube Music",
      icon: <ConnectIcons />,
      description: "Connected to your YouTube Music account",
      fakeTrack: "As It Was",
      fakeArtist: "Harry Styles",
      status: "Playing from your Mix",
      albumArt:
        "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Amazon Music",
      icon: <ConnectIcons />,
      description: "Connected to your Amazon Music account",
      fakeTrack: "Flowers",
      fakeArtist: "Miley Cyrus",
      status: "Streaming from Prime Music",
      albumArt:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Tidal",
      icon: <ConnectIcons />,
      description: "Connected to your Tidal account",
      fakeTrack: "Break My Soul",
      fakeArtist: "Beyoncé",
      status: "Playing HiFi quality",
      albumArt:
        "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?auto=format&fit=crop&w=400&q=80",
    },
  ];

  const handleDrag = (e: React.DragEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    setUploadProgress(0);
    setUploadComplete(false);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setUploadComplete(true);
        const url = URL.createObjectURL(file);
        setUploadedFileUrl(url);
        
        const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
        setTrackTitle(fileNameWithoutExt);
        setArtistName("Unknown Artist");
        setAlbumArt("https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80");
        setServiceDescription("Local Music File");
        
        extractAudioMetadata(file).then((metadata) => {
          if (metadata.title && metadata.title.trim()) {
            setTrackTitle(metadata.title);
          }
          if (metadata.artist && metadata.artist.trim()) {
            setArtistName(metadata.artist);
          }
          if (metadata.album && metadata.album.trim()) {
            setServiceDescription(`Album: ${metadata.album}`);
          }
        }).catch(() => {
          console.log("Could not extract metadata");
        });
        
        cleanupAudioInstance({ audioRef, audioContextRef });
        lastBeatTimes.current = [];
        lastPeak.current = 0;
        particles.current = [];
        frameCount.current = 0;
        setupAudioInstance({
          url,
          audioRef,
          audioContextRef,
          analyserRef,
          sourceRef,
          onPlaying: () => {
            setIsPlaying(true);
            initAudioContext();
            visualize();
          },
        });
        setTimeout(() => {
          setShowUploadPage(false);
          setFileName("");
          setUploadProgress(0);
          setUploadComplete(false);
          if (inputRef.current) inputRef.current.value = "";
        }, 700);
      }
    }, 200);
  };

  const extractAudioMetadata = async (file: File): Promise<{
    title?: string;
    artist?: string;
    album?: string;
    year?: string;
  }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const uint8Array = new Uint8Array(arrayBuffer);
          
          if (uint8Array[0] === 0x49 && uint8Array[1] === 0x44 && uint8Array[2] === 0x33) {
            const metadata = parseID3v2(uint8Array);
            resolve(metadata);
          } else {
            const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
            const parts = fileNameWithoutExt.split(' - ');
            if (parts.length >= 2) {
              resolve({
                artist: parts[0].trim(),
                title: parts[1].trim()
              });
            } else {
              resolve({});
            }
          }
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const parseID3v2 = (data: Uint8Array): {
    title?: string;
    artist?: string;
    album?: string;
    year?: string;
  } => {
    const metadata: { title?: string; artist?: string; album?: string; year?: string } = {};
    
    try {
      let offset = 10;
      
      while (offset < data.length - 10) {
        const frameID = String.fromCharCode(data[offset], data[offset + 1], data[offset + 2], data[offset + 3]);
        const frameSize = (data[offset + 4] << 21) | (data[offset + 5] << 14) | (data[offset + 6] << 7) | data[offset + 7];
        
        if (frameSize === 0) break;
        
        const frameData = data.slice(offset + 10, offset + 10 + frameSize);
        
        switch (frameID) {
          case 'TIT2': 
            metadata.title = decodeText(frameData);
            break;
          case 'TPE1': 
            metadata.artist = decodeText(frameData);
            break;
          case 'TALB': 
            metadata.album = decodeText(frameData);
            break;
          case 'TYER': 
            metadata.year = decodeText(frameData);
            break;
        }
        
        offset += 10 + frameSize;
      }
    } catch (error) {
      console.log("Error parsing ID3:", error);
    }
    
    return metadata;
  };

  const decodeText = (data: Uint8Array): string => {
    if (data.length === 0) return '';
    
    const encoding = data[0];
    const textData = data.slice(1);
    
    try {
      switch (encoding) {
        case 0: 
          return new TextDecoder('latin1').decode(textData);
        case 1: 
        case 2: 
        case 3: 
          return new TextDecoder('utf-8').decode(textData);
        default:
          return new TextDecoder('utf-8').decode(textData);
      }
    } catch {
      return String.fromCharCode(...textData);
    }
  };

  const openFileDialog = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleBackToLanding = () => {
    setShowUploadPage(false);
    setDragActive(false);
    setUploadProgress(0);
    setFileName("");
    setUploadComplete(false);
  };

  useEffect(() => {
    if (uploadedFileUrl && !showUploadPage && audioRef.current) {
      audioRef.current.load();
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [uploadedFileUrl, showUploadPage]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateProgress = () => {
      setAudioProgress(audio.currentTime);
      setAudioDuration(audio.duration || 0);
    };
    
    const handleEnded = () => {
      setIsPlaying(false);
      setTempo(0);
      setEnergyLevel(0);
      lastBeatTimes.current = [];
      lastPeak.current = 0;
      particles.current = [];
      frameCount.current = 0;
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };
    
    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", updateProgress);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", updateProgress);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, [uploadedFileUrl]);

  // console.log("Rendering MusicMural component",isPlaying);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current && audioRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 2048;

        sourceRef.current = audioContextRef.current.createMediaElementSource(
          audioRef.current
        );
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
        
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().then(() => {
          }).catch((error) => {
            console.error("Error resuming audio context:", error);
          });
        }
      } catch (error) {
        console.error("Error initializing audio context:", error);
      }
    } else if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().then(() => {
      }).catch((error) => {
        console.error("Error resuming audio context:", error);
      });
    }
  }, []);

  const visualize = useCallback(() => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const timeArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);

      analyserRef.current!.getByteFrequencyData(dataArray);
      analyserRef.current!.getByteTimeDomainData(timeArray);

      const energy =
        dataArray.reduce((acc, val) => acc + val, 0) / bufferLength / 255;
      frameCount.current++;
      if (frameCount.current % 6 === 0) {
        setEnergyLevel(energy);
      }

      const now = performance.now();
      const threshold = 150;
      const peakIndices: number[] = [];
      for (let i = 1; i < timeArray.length - 1; i++) {
        if (
          timeArray[i] > threshold &&
          timeArray[i] > timeArray[i - 1] &&
          timeArray[i] > timeArray[i + 1]
        ) {
          peakIndices.push(i);
        }
      }
      if (peakIndices.length > 0 && now - lastPeak.current > 120) {
        lastBeatTimes.current.push(now);
        lastPeak.current = now;
        if (lastBeatTimes.current.length > 10) {
          lastBeatTimes.current.shift();
        }
        if (lastBeatTimes.current.length > 1) {
          const intervals: number[] = [];
          for (let i = 1; i < lastBeatTimes.current.length; i++) {
            intervals.push(
              lastBeatTimes.current[i] - lastBeatTimes.current[i - 1]
            );
          }
          const avgInterval =
            intervals.reduce((a, b) => a + b, 0) / intervals.length;
          const bpm = 60000 / avgInterval;
          setTempo(bpm);
        }
      }

      ctx.fillStyle = `rgba(10, 10, 10, ${0.1 + (1 - energy) * 0.05})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const waveformLineWidth = 4 + energy * 8;
      ctx.lineWidth = waveformLineWidth;
      
      ctx.shadowColor = 'rgba(139, 92, 246, 0.8)';
      ctx.shadowBlur = 15 + energy * 20;
      
      ctx.strokeStyle = `rgba(139, 92, 246, ${0.7 + energy * 0.3})`;
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = timeArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.stroke();
      
      ctx.lineWidth = waveformLineWidth * 0.6;
      ctx.shadowBlur = 8 + energy * 12;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + energy * 0.2})`;
      ctx.beginPath();
      
      x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = timeArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }
      
      ctx.stroke();
      
      ctx.shadowBlur = 0;
      
      const barWidth = (canvas.width / bufferLength) * 2;
      let barX = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.3;

        const hue = (i / bufferLength) * 60 + 240;
        ctx.fillStyle = `hsla(${hue}, 70%, 50%, ${0.2 + energy * 0.3})`;

        ctx.fillRect(barX, canvas.height - barHeight, barWidth, barHeight);
        barX += barWidth + 1;
      }

      if (energy > 0.3 && particles.current.length < 100) {
        for (let i = 0; i < energy * 5; i++) {
          particles.current.push(
            createParticle(
              Math.random() * canvas.width,
              Math.random() * canvas.height,
              energy
            )
          );
        }
      }

      particles.current = particles.current.filter((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.01;
        particle.size *= 0.98;

        drawShape(
          ctx,
          particle.x,
          particle.y,
          particle.size,
          particle.shape,
          particle.color,
          particle.life
        );

        return particle.life > 0 && particle.size > 1;
      });

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, 50 + i * 30 + energy * 100, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 146, 60, ${(0.2 - i * 0.03) * energy})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    draw();
  }, []);

  const handlePlayPause = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (isProcessingPlayPause.current) {
      return;
    }
    
    const audio = audioRef.current;
    if (!audio) return;
    
    isProcessingPlayPause.current = true;
    
    try {
      const currentPlayingState = isPlaying;
      
      if (currentPlayingState) {
        // Pause the audio
        audio.pause();
        
        // Cancel animation frame immediately
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
          animationIdRef.current = 0;
        }
        
        // Reset audio context gains
        if (gainNodeRef.current && audioContextRef.current) {
          gainNodeRef.current.gain.cancelScheduledValues(audioContextRef.current.currentTime);
          gainNodeRef.current.gain.setValueAtTime(0, audioContextRef.current.currentTime);
        }
        if (bassGainRef.current && audioContextRef.current) {
          bassGainRef.current.gain.cancelScheduledValues(audioContextRef.current.currentTime);
          bassGainRef.current.gain.setValueAtTime(0, audioContextRef.current.currentTime);
        }
        
        // Batch state updates to prevent multiple re-renders
        setIsPlaying(false);
        setTempo(0);
        setEnergyLevel(0);
        
        // Reset refs
        lastBeatTimes.current = [];
        lastPeak.current = 0;
        particles.current = [];
        frameCount.current = 0;
      } else {
        // Play the audio
        await audio.play();
        
        // Set audio context gains
        if (gainNodeRef.current && audioContextRef.current) {
          gainNodeRef.current.gain.cancelScheduledValues(audioContextRef.current.currentTime);
          gainNodeRef.current.gain.setValueAtTime(0.2, audioContextRef.current.currentTime);
        }
        if (bassGainRef.current && audioContextRef.current) {
          bassGainRef.current.gain.cancelScheduledValues(audioContextRef.current.currentTime);
          bassGainRef.current.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
        }
        
        setIsPlaying(true);
        initAudioContext();
        
        // Start visualization after a short delay to ensure audio is playing
        setTimeout(() => {
          if (audio && !audio.paused && isPlaying) {
            visualize();
          }
        }, 50);
      }
    } catch (error) {
      console.error("Error in play/pause:", error);
      setIsPlaying(false);
    } finally {
      isProcessingPlayPause.current = false;
    }
  }, [isPlaying, initAudioContext, visualize]);

  const formatTime = (sec: number) => {
    if (isNaN(sec) || sec === Infinity) return "Live";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const value = Number(e.target.value);
    audio.currentTime = value;
    setAudioProgress(value);
  };

  const createParticle = (x: number, y: number, energy: number) => {
    const shapes: Array<"circle" | "square" | "triangle"> = [
      "circle",
      "square",
      "triangle",
    ];
    const colors = [
      `rgba(139, 92, 246, ${energy})`,
      `rgba(59, 130, 246, ${energy})`,
      `rgba(236, 72, 153, ${energy})`,
      `rgba(251, 146, 60, ${energy})`,
    ];

    return {
      x,
      y,
      vx: (Math.random() - 0.5) * energy * 10,
      vy: (Math.random() - 0.5) * energy * 10,
      size: Math.random() * 20 + 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
    };
  };

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    shape: string,
    color: string,
    life: number
  ) => {
    ctx.globalAlpha = life;
    ctx.fillStyle = color;

    switch (shape) {
      case "circle":
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "square":
        ctx.fillRect(x - size, y - size, size * 2, size * 2);
        break;
      case "triangle":
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x - size, y + size);
        ctx.lineTo(x + size, y + size);
        ctx.closePath();
        ctx.fill();
        break;
    }
    ctx.globalAlpha = 1;
  };

  useEffect(() => {
    if (isPlaying) {
      initAudioContext();
      const startVisualization = () => {
        if (analyserRef.current && canvasRef.current) {
          visualize();
        } else {
          setTimeout(startVisualization, 100);
        }
      };
      startVisualization();
    } else {
      cancelAnimationFrame(animationIdRef.current);
    }

    return () => {
      cancelAnimationFrame(animationIdRef.current);
    };
  }, [isPlaying, visualize, initAudioContext]);

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleToggleFullscreen = () => {
    if (isFullscreen) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
    setIsFullscreen(!isFullscreen);
  };

  const resetMusicState = useCallback(() => {
    setUploadedFileUrl(null);
    setTrackTitle("Track Title");
    setArtistName("Artist Name");
    setAlbumArt("");
    setServiceDescription("");
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioDuration(0);
    setEnergyLevel(0);
    setTempo(0);
    cleanupAudioInstance({ audioRef, audioContextRef });
    lastBeatTimes.current = [];
    lastPeak.current = 0;
    particles.current = [];
    frameCount.current = 0;
  }, []);

  function setupAudioInstance({
    url,
    audioRef,
    audioContextRef,
    analyserRef,
    sourceRef,
    onPlaying,
  }: {
    url: string;
    audioRef: React.MutableRefObject<HTMLAudioElement | null>;
    audioContextRef: React.MutableRefObject<AudioContext | null>;
    analyserRef: React.MutableRefObject<AnalyserNode | null>;
    sourceRef: React.MutableRefObject<MediaElementAudioSourceNode | null>;
    onPlaying: () => void;
  }) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeEventListener("playing", onPlaying);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    sourceRef.current = null;
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    audioRef.current = audio;
    const audioContext = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
    audioContextRef.current = audioContext;
    const analyser = audioContext.createAnalyser();
    analyserRef.current = analyser;
    analyser.fftSize = 2048;
    const source = audioContext.createMediaElementSource(audio);
    sourceRef.current = source;
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    audio.addEventListener("playing", onPlaying);
    
    const handleEnded = () => {
      setIsPlaying(false);
      setTempo(0);
      setEnergyLevel(0);
      lastBeatTimes.current = [];
      lastPeak.current = 0;
      particles.current = [];
      frameCount.current = 0;
    };
    audio.addEventListener("ended", handleEnded);
    
    
    if (audioContext.state === 'suspended') {
      audioContext.resume().then(() => {
      }).catch((error) => {
        console.error("Error resuming audio context in setupAudioInstance:", error);
      });
    }
    
    audio.play().catch((err) => {
      console.error("Error playing audio:", err);
    });
    
    const isLiveStream = url.includes('streaming.tdiradio.com') || url.includes('live');
    if (isLiveStream) {
      const resetTimeout = setTimeout(() => {
        if (audio.paused || audio.ended) {
          setTempo(0);
          setEnergyLevel(0);
          lastBeatTimes.current = [];
          lastPeak.current = 0;
          particles.current = [];
          frameCount.current = 0;
        }
      }, 30000);
      
      const cleanupTimeout = () => {
        clearTimeout(resetTimeout);
        audio.removeEventListener('pause', cleanupTimeout);
        audio.removeEventListener('ended', cleanupTimeout);
      };
      audio.addEventListener('pause', cleanupTimeout);
      audio.addEventListener('ended', cleanupTimeout);
    }
  }

  function cleanupAudioInstance({
    audioRef,
    audioContextRef,
  }: {
    audioRef: React.MutableRefObject<HTMLAudioElement | null>;
    audioContextRef: React.MutableRefObject<AudioContext | null>;
  }) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeEventListener("playing", () => {});
      audioRef.current.removeEventListener("ended", () => {});
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }

  const EnergyMeter: React.FC<{ energyLevel: number; tempo: number }> =
    React.memo(({ energyLevel, tempo }) => (
      <div className="glass-strong rounded-xl p-3 z-10 shadow-xl border border-white/20 min-w-[170px] tempo-transition">
        <div className="text-center mb-3">
          <h3 className="text-sm font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tempo-responsive">
            Color Energy
          </h3>
        </div>
        <div className="text-white text-xs font-medium mb-2 flex flex-col gap-1">
          <span className="tempo-responsive">Energy Level: {Math.round(energyLevel * 100)}%</span>
          <span className="tempo-responsive">Tempo: {Math.round(tempo)} BPM</span>
        </div>
        <div className="w-40 h-2 bg-gray-700/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full tempo-transition"
            style={{ width: `${energyLevel * 100}%` }}
          />
        </div>
      </div>
    ));
  EnergyMeter.displayName = "EnergyMeter";

  // PlayerControls.displayName = "PlayerControls";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        :root {
          --tempo-duration: 1s;
          --tempo-duration-fast: 0.5s;
          --tempo-duration-slow: 2s;
          --tempo-delay: 0.25s;
          --glass-bg: rgba(255, 255, 255, 0.1);
          --glass-bg-dark: rgba(0, 0, 0, 0.2);
          --glass-border: rgba(255, 255, 255, 0.2);
          --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          --glass-backdrop: blur(10px);
        }
        body {
          font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        }
        .glass {
          background: var(--glass-bg);
          backdrop-filter: var(--glass-backdrop);
          -webkit-backdrop-filter: var(--glass-backdrop);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
        }
        .glass-dark {
          background: var(--glass-bg-dark);
          backdrop-filter: var(--glass-backdrop);
          -webkit-backdrop-filter: var(--glass-backdrop);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
        }
        .glass-strong {
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
        }
        .glass-subtle {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }
        .progress-slider {
          background: linear-gradient(to right, #3b82f6 var(--progress, 0%), #374151 var(--progress, 0%)) !important;
          -webkit-appearance: none;
          appearance: none;
        }
        .progress-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 0;
          height: 0;
          background: transparent;
        }
        .progress-slider::-moz-range-thumb {
          width: 0;
          height: 0;
          background: transparent;
          border: none;
        }
        .progress-slider::-moz-range-track {
          background: transparent;
        }
        .tempo-transition {
          transition: all var(--tempo-duration) ease-in-out;
        }
        .tempo-responsive {
          animation-duration: var(--tempo-duration);
        }
      `}</style>
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
      {/* Glassmorphism background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      
      <header className="sticky top-0 z-50 w-full glass-dark flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4 shadow-lg border-b border-gray-700/50 relative">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform tempo-transition">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="tempo-responsive"
            >
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
              <path
                d="M8 12a4 4 0 1 1 8 0"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent tempo-responsive">
            Music Mural
          </span>
        </div>
      </header>

      {/* Main content wrapper with z-index */}
      <div className="relative z-10 flex-1">
      {showStreamingPage ? (
        <div className={`flex-1 flex flex-col items-center justify-center w-full text-white p-3 sm:p-6 lg:p-8 transition-all duration-300 ${
          showLoadingTransition ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}>
          <div className="w-full max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 lg:mb-8 gap-3 sm:gap-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent text-center sm:text-left">
                Connect to Music Service
              </h1>
              <button
                className="text-gray-300 hover:text-white text-sm font-medium px-3 sm:px-4 lg:px-6 py-2 rounded-xl border border-white/20 glass transition-all transform hover:scale-105 w-full sm:w-auto"
                onClick={() => setShowStreamingPage(false)}
                disabled={!!connectingService}
              >
                Back
              </button>
            </div>

            {connectingService && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden safe-area-inset">
                <div className="glass-strong rounded-2xl p-4 sm:p-6 lg:p-8 max-w-sm w-full mx-auto text-center transform transition-all duration-300 my-auto">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                    {connectedService ? 'Preparing Music...' : 'Connecting...'}
                  </h3>
                  <p className="text-gray-300 text-xs sm:text-sm mb-3 sm:mb-4 px-2">
                    {connectingService}
                  </p>
                  {connectedService && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 sm:gap-3 text-left">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700/50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-white">
                            <ConnectIcons />
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                            {connectedService}
                          </h4>
                          <p className="text-xs text-gray-400">
                            {isMusicReady ? 'Ready to play!' : 'Loading audio...'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="space-y-3 sm:space-y-4 lg:space-y-6">
              {streamingServices.map((service) => (
                <div
                  key={service.name}
                  className="flex flex-col cursor-pointer sm:flex-row sm:items-center gap-3 sm:gap-4 lg:gap-6 p-3 sm:p-4 lg:p-5 glass rounded-xl border border-white/20 hover:glass-strong transition-all"
                >
                  <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 flex-1">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-white" aria-label={service.name}>
                        {service.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-white truncate">
                        {service.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-0.5 sm:mt-1 line-clamp-2">
                        {service.description}
                      </p>
                      {connectedService === service.name && (
                        <p className="text-xs text-green-400 mt-1">
                          {service.status}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    className={`px-3 sm:px-4 cursor-pointer lg:px-6 py-2 sm:py-2.5 rounded-lg font-medium transition-all text-xs sm:text-sm lg:text-base whitespace-nowrap flex-shrink-0 ${
                      connectingService === service.name
                        ? "bg-gray-700 text-gray-300"
                        : connectedService === service.name
                        ? "bg-green-600 text-white"
                        : "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700"
                    }`}
                    onClick={() => {
                      setConnectingService(service.name);
                      const isPremiumService = [
                        "Spotify",
                        "Apple Music",
                        "Tidal",
                      ].includes(service.name);

                      setTimeout(() => {
                        setConnectingService(
                          service.name + " - Authenticating..."
                        );
                      }, 500);

                      setTimeout(
                        () => {
                          setConnectingService(
                            service.name + " - Loading playlist..."
                          );
                        },
                        isPremiumService ? 1500 : 1200
                      );

                      setTimeout(
                        () => {
                          setConnectingService(
                            service.name + " - Preparing music..."
                          );
                          setConnectedService(service.name);
                          setTrackTitle(service.fakeTrack);
                          setArtistName(service.fakeArtist);
                          setAlbumArt(service.albumArt);
                          setServiceDescription(service.description);
                          
                          if (audioRef.current) {
                            audioRef.current.pause();
                            audioRef.current.currentTime = 0;
                          }
                          if (audioContextRef.current) {
                            audioContextRef.current.close();
                            audioContextRef.current = null;
                          }
                          analyserRef.current = null;
                          sourceRef.current = null;
                          lastBeatTimes.current = [];
                          lastPeak.current = 0;
                          particles.current = [];
                          frameCount.current = 0;
                          
                          const generateTone = () => {
                            try {
                              const audioContext = new (window.AudioContext ||
                                (window as unknown as { webkitAudioContext: typeof AudioContext })
                                  .webkitAudioContext)();
                              audioContextRef.current = audioContext;
                              
                              const analyser = audioContext.createAnalyser();
                              analyserRef.current = analyser;
                              analyser.fftSize = 2048;
                              
                              const oscillator = audioContext.createOscillator();
                              const gainNode = audioContext.createGain();
                              const bassOsc = audioContext.createOscillator();
                              const bassGain = audioContext.createGain();
                              
                              oscillator.type = 'triangle';
                              bassOsc.type = 'sawtooth';
                              gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                              bassGain.gain.setValueAtTime(0.1, audioContext.currentTime);
                              
                                oscillator.connect(gainNode);
                              bassOsc.connect(bassGain);
                              gainNode.connect(analyser);
                              bassGain.connect(analyser);
                              analyser.connect(audioContext.destination);
                              
                              const pattern = [
                                { freq: 220, bass: 110, duration: 0.5 }, 
                                { freq: 246.94, bass: 123.47, duration: 0.5 },  
                                { freq: 261.63, bass: 130.81, duration: 0.5 }, 
                                { freq: 293.66, bass: 146.83, duration: 0.5 }, 
                                { freq: 329.63, bass: 164.81, duration: 0.5 }, 
                                { freq: 293.66, bass: 146.83, duration: 0.5 }, 
                                { freq: 261.63, bass: 130.81, duration: 0.5 }, 
                                { freq: 246.94, bass: 123.47, duration: 0.5 }, 
                              ];
                              
                              const loopDuration = pattern.reduce((sum, note) => sum + note.duration, 0);
                              let currentTime = audioContext.currentTime;
                              
                              const scheduleNotes = () => {
                                pattern.forEach((note, index) => {
                                  const noteTime = currentTime + index * note.duration;
                                  oscillator.frequency.setValueAtTime(note.freq, noteTime);
                                  bassOsc.frequency.setValueAtTime(note.bass, noteTime);
                                  
                                  if (index % 2 === 0) {
                                    gainNode.gain.setValueAtTime(0.25, noteTime);
                                    bassGain.gain.setValueAtTime(0.15, noteTime);
                                  } else {
                                    gainNode.gain.setValueAtTime(0.2, noteTime);
                                    bassGain.gain.setValueAtTime(0.1, noteTime);
                                  }
                                });
                                currentTime += loopDuration;
                              };
                              
                              for (let i = 0; i < 10; i++) {
                                scheduleNotes();
                              }
                              
                              const scheduleNextLoop = () => {
                                if (isPlaying) {
                                  scheduleNotes();
                                  setTimeout(scheduleNextLoop, loopDuration * 1000);
                                }
                              };
                              
                              setTimeout(scheduleNextLoop, loopDuration * 1000);
                              
                              oscillator.start(audioContext.currentTime);
                              bassOsc.start(audioContext.currentTime);
                              
                              oscillatorRef.current = oscillator;
                              bassOscRef.current = bassOsc;
                              gainNodeRef.current = gainNode;
                              bassGainRef.current = bassGain;
                              
                              const virtualAudio = new Audio();
                              virtualAudio.crossOrigin = "anonymous";
                              Object.defineProperty(virtualAudio, 'duration', {
                                get: () => Infinity
                              });
                              Object.defineProperty(virtualAudio, 'currentTime', {
                                get: () => 0,
                                set: () => {}
                              });
                              audioRef.current = virtualAudio;
                              
                              setTimeout(() => {
                                setIsPlaying(true);
                                initAudioContext();
                                visualize();
                                setIsMusicReady(true);
                                setTimeout(() => {
                                  setShowLoadingTransition(true);
                                  setTimeout(() => {
                                    setShowStreamingPage(false);
                                    setConnectingService(null);
                                    setConnectedService(null);
                                    setIsMusicReady(false);
                                    setShowLoadingTransition(false);
                                  }, 300);  
                                }, 500); 
                              }, 100);
                              
                              setUploadedFileUrl('virtual://tone-generated');
                              
                            } catch (error) {
                              console.error('Error generating tone:', error);
                              setIsMusicReady(true);
                              setTimeout(() => {
                                setShowLoadingTransition(true);
                                setTimeout(() => {
                                  setShowStreamingPage(false);
                                  setConnectingService(null);
                                  setConnectedService(null);
                                  setIsMusicReady(false);
                                  setShowLoadingTransition(false);
                                }, 300);  
                              }, 500);
                            }
                          };
                          
                          generateTone();
                        },
                        isPremiumService ? 2500 : 2000
                      );
                    }}
                    disabled={!!connectingService}
                  >
                    {connectingService === service.name
                      ? "Connecting..."
                      : connectingService ===
                        service.name + " - Authenticating..."
                      ? "Authenticating..."
                      : connectingService ===
                        service.name + " - Loading playlist..."
                      ? "Loading playlist..."
                      : connectedService === service.name
                      ? "Connected!"
                      : "Connect"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : showUploadPage ? (
        <div className="min-h-screen flex flex-col items-center px-4 sm:px-4 py-8 sm:py-12 bg-gradient-to-b from-gray-900 to-gray-800">
          <div className="w-full max-w-4xl mx-auto px-4 sm:px-0">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Upload Your Music
              </h2>
              <button
                className="text-gray-300 hover:text-white text-sm font-medium px-6 py-2 rounded-xl border border-white/20 glass transition-all transform hover:scale-105"
                onClick={handleBackToLanding}
              >
                Back
              </button>
            </div>
            <p className="text-gray-400 mb-8 text-base">
              Drag and drop your audio file here or browse to select a file from
              your device. Supported formats: MP3
            </p>

            <form
              className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center mb-8 transition-all duration-200 ${
                dragActive
                  ? "border-blue-400 glass-strong"
                  : "border-white/30 glass"
              }`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={openFileDialog}
              style={{ cursor: "pointer" }}
            >
              <input
                ref={inputRef}
                type="file"
                accept="audio/mp3,audio/wav,audio/flac"
                className="hidden"
                onChange={handleChange}
              />
              <div className="flex flex-col items-center">
                <span className="text-white font-semibold text-base mb-3">
                  Drag and drop your file here
                </span>
                <span className="text-gray-400 mb-4 text-sm">Or</span>
                <button
                  type="button"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-lg text-base transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 shadow-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    openFileDialog();
                  }}
                >
                  Browse Files
                </button>
                {fileName && (
                  <span className="text-gray-300 mt-4 font-medium text-sm">
                    {fileName}
                  </span>
                )}
              </div>
            </form>

            <div className="mb-4">
              <span className="text-white font-medium text-base">
                Upload Progress
              </span>
              <div className="w-full h-2 glass-subtle rounded-full mt-3 mb-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span className="text-gray-300 text-xs font-medium">
                {uploadProgress}%
              </span>
            </div>

            {uploadComplete && (
              <div className="mt-6 mb-4 text-green-400 font-semibold text-center text-base bg-green-400/10 py-3 px-6 rounded-xl">
                Upload complete! Your file has been uploaded.
              </div>
            )}
          </div>
        </div>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center w-full relative px-4 sm:px-0 pb-24 sm:pb-0">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full opacity-80"
            style={{ zIndex: 0 }}
          />
          {uploadedFileUrl && (
            <>
              <div className="absolute top-6 right-6 glass-strong rounded-xl p-3 z-10 shadow-xl border border-white/20 min-w-[170px] hidden lg:block">
                <EnergyMeter energyLevel={energyLevel} tempo={tempo} />
              </div>  
              <div className="w-full glass-strong rounded-xl p-3 z-10 shadow-xl border border-white/20 min-w-[170px] mb-4 block lg:hidden mx-auto mt-4">
                <EnergyMeter energyLevel={energyLevel} tempo={tempo} />
              </div>
            </>
          )}
          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-0">
            <div className="h-4" />
            {!uploadedFileUrl ? (
              <div className="flex-1 flex flex-col items-center justify-center w-full relative">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
                  <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-600/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
                </div>

                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 3}s`,
                        animationDuration: `${3 + Math.random() * 4}s`
                      }}
                    />
                  ))}
                </div>

                <div className="relative z-10 w-full max-w-6xl flex flex-col items-center">
                  <div className="text-center mb-12">
                    <div className="mb-6">
                      <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-2xl mb-6 transform hover:scale-110 transition-transform duration-300 tempo-transition">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="white" className="tempo-responsive">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                    </div>
                    
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent leading-tight tempo-responsive">
                      Visualize Your
                      <span className="block bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Music
                      </span>
                    </h1>
                    
                    <p className="text-xl sm:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed tempo-responsive">
                      Transform your favorite tracks into stunning visual experiences with our advanced music visualization platform.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                      <button
                        className="group cursor-pointer relative bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-400/50 shadow-2xl hover:shadow-blue-500/25 tempo-transition"
                        onClick={() => {
                          resetMusicState();
                          setShowUploadPage(true);
                        }}
                      >
                        <span className="relative z-10 flex items-center gap-3">
                          <svg width="25" height="25" fill="currentColor" className="group-hover:scale-110 transition-transform tempo-responsive">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                          </svg>
                          Upload Music
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </button>
                      
                      <button
                        className="group relative cursor-pointer glass-strong hover:glass-strong text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-400/50 shadow-2xl border border-white/30 hover:border-white/50 tempo-transition"
                        onClick={() => {
                          resetMusicState();
                          setShowStreamingPage(true);
                        }}
                      >
                        <span className="relative z-10 flex items-center gap-3">
                          <svg width="25" height="25" fill="currentColor" className="group-hover:scale-110 transition-transform tempo-responsive">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                          </svg>
                          Connect to Streaming
                        </span>
                        <div className="absolute inset-0 bg-gray-700/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl mb-8">
                    <div className="text-center tempo-transition">
                      <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2 tempo-responsive">
                        100%
                      </div>
                      <div className="text-gray-400 text-sm tempo-responsive">Real-time</div>
                    </div>
                    <div className="text-center tempo-transition">
                      <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2 tempo-responsive">
                        50+
                      </div>
                      <div className="text-gray-400 text-sm tempo-responsive">Visual Effects</div>
                    </div>
                    <div className="text-center tempo-transition">
                      <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2 tempo-responsive">
                        6
                      </div>
                      <div className="text-gray-400 text-sm tempo-responsive">Streaming Services</div>
                    </div>
                    <div className="text-center tempo-transition">
                      <div className="text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-500 bg-clip-text text-transparent mb-2 tempo-responsive">
                        ∞
                      </div>
                      <div className="text-gray-400 text-sm tempo-responsive">Possibilities</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center w-full">
                {/* Back Button */}
                <div className="w-full max-w-4xl flex justify-start mb-6">
                  <button
                    className="group glass-strong hover:glass-strong text-white font-semibold px-4 py-2 rounded-xl text-sm transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 shadow-lg border border-white/30 hover:border-white/50 flex items-center gap-2 tempo-transition"
                    onClick={() => {
                      // Stop audio first
                      if (audioRef.current) {
                        audioRef.current.pause();
                        audioRef.current.currentTime = 0;
                        audioRef.current.src = "";
                      }
                      
                      // Cancel animation immediately
                      if (animationIdRef.current) {
                        cancelAnimationFrame(animationIdRef.current);
                        animationIdRef.current = 0;
                      }
                      
                      // Clear and reset canvas
                      if (canvasRef.current) {
                        const ctx = canvasRef.current.getContext('2d');
                        if (ctx) {
                          // Clear the entire canvas
                          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                          // Fill with a solid background to remove any residual waveforms
                          ctx.fillStyle = 'rgba(10, 10, 10, 1)';
                          ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                        }
                      }
                      
                      // Close audio context
                      if (audioContextRef.current) {
                        audioContextRef.current.close();
                        audioContextRef.current = null;
                      }
                      
                      // Clear all audio-related refs
                      analyserRef.current = null;
                      sourceRef.current = null;
                      gainNodeRef.current = null;
                      bassGainRef.current = null;
                      oscillatorRef.current = null;
                      bassOscRef.current = null;
                      
                      // Clear particles and reset counters
                      particles.current = [];
                      frameCount.current = 0;
                      lastBeatTimes.current = [];
                      lastPeak.current = 0;
                      
                      // Reset all state variables
                      setIsPlaying(false);
                      setUploadedFileUrl(null);
                      setFileName("");
                      setTrackTitle("Track Title");
                      setArtistName("Artist Name");
                      setAlbumArt("");
                      setServiceDescription("");
                      setAudioProgress(0);
                      setAudioDuration(0);
                      setEnergyLevel(0);
                      setTempo(0);
                      setUploadComplete(false);
                      setUploadProgress(0);
                      setShowUploadPage(false);
                      setShowStreamingPage(false);
                      setConnectingService(null);
                      setConnectedService(null);
                      setIsMusicReady(false);
                      setShowLoadingTransition(false);
                    }}
                    aria-label="Back to homepage"
                  >
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" className="group-hover:scale-110 transition-transform tempo-responsive">
                      <path
                        d="M19 12H5m0 0l7 7m-7-7l7-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Back to Home
                  </button>
                </div>
                
                <div className="w-full max-w-4xl flex flex-col items-center mb-8">
                  <h1 className="text-center text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    Visualize Your Music
                  </h1>

                  <div className="flex gap-4 mb-2 flex-wrap justify-center">
                    <button
                      className="bg-gradient-to-r cursor-pointer from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-lg text-base transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 shadow-lg"
                      onClick={() => {
                        resetMusicState();
                        setShowUploadPage(true);
                      }}
                    >
                      Upload Music
                    </button>
                    <button
                      className="glass-strong hover:glass-strong text-white font-semibold px-6 py-2 rounded-lg text-base transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 shadow-lg border border-white/30 hover:border-white/50"
                      onClick={() => {
                        resetMusicState();
                        setShowStreamingPage(true);
                      }}
                    >
                      Connect to Streaming
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-center w-full">
                  <div className="glass-strong rounded-2xl shadow-xl p-3 mb-6 w-44 h-44 flex items-center justify-center border border-white/20 transform hover:scale-105 transition-transform tempo-transition">
                    {albumArt ? (
                      <img
                        src={albumArt}
                        alt="Album Art"
                        className="rounded-xl object-cover w-40 h-40 shadow-lg tempo-responsive"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80";
                        }}
                      />
                    ) : (
                      <div className="w-40 h-40 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="white" className="tempo-responsive">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm0 18c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6zm0-10c-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="text-center mb-6">
                    <div className="text-white text-lg font-bold mb-1 tempo-responsive">
                      {trackTitle}
                    </div>
                    <div className="text-blue-300 text-base font-medium tempo-responsive">{artistName}</div>
                    {serviceDescription && (
                      <div className="text-purple-100 text-sm mt-1 font-medium tempo-responsive">
                        {serviceDescription}
                      </div>
                    )}
                  </div>
                  <PlayerControls
                    isPlaying={isPlaying}
                    onPlayPause={handlePlayPause}
                  />  
                  <div className="w-full max-w-4xl flex flex-col items-center mt-4 mb-16 sm:mb-8">
                    <div className="flex justify-between w-full mb-1 px-1">
                      {audioRef.current &&
                      (isNaN(audioRef.current.duration) ||
                        audioRef.current.duration === Infinity) ? (
                        <span className="text-pink-400 text-xs font-semibold">
                          Live
                        </span>
                      ) : (
                        <>
                          <span className="text-gray-300 text-xs font-medium">
                            {formatTime(audioProgress)}
                          </span>
                          <span className="text-gray-300 text-xs font-medium">
                            {formatTime(audioDuration)}
                          </span>
                        </>
                      )}
                    </div>
                    {audioRef.current &&
                    (isNaN(audioRef.current.duration) ||
                      audioRef.current.duration === Infinity) ? null : (
                      <input
                        type="range"
                        min={0}
                        max={audioDuration || 0}
                        value={audioProgress}
                        onChange={handleSeek}
                        className="w-full h-2 glass-subtle rounded-full overflow-hidden appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 progress-slider"
                        style={{
                          "--progress": `${(audioProgress / (audioDuration || 1)) * 100}%`,
                        } as React.CSSProperties}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          {uploadedFileUrl && (
            <button
              onClick={handleToggleFullscreen}
              className="fixed bottom-4 right-4 z-50 glass text-white rounded-full p-2 sm:absolute sm:bottom-4 sm:right-4 sm:p-2.5 shadow-lg focus:outline-none"
              aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M9 9H5V5M15 9h4V5M15 15h4v4M9 15H5v4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M15 5h4v4M9 5H5v4m10 10h4v-4M9 19H5v-4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          )}
        </main>
      )}
      </div>
      
      <footer className="w-full glass-dark border-t border-white/20 relative z-10">
        <div className="w-full px-4 sm:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
            <div className="flex items-center gap-3 sm:gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform tempo-transition">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="tempo-responsive"
                >
                  <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
                  <path
                    d="M8 12a4 4 0 1 1 8 0"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="text-center sm:text-left">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent tempo-responsive">
                  Music Mural
                </span>
                <p className="text-gray-400 text-xs mt-0.5 tempo-responsive">Music Visualization App</p>
              </div>
            </div>
            
            <div className="text-center sm:text-right">
              <p className="text-gray-400 text-xs tempo-responsive">
                © 2025 Music Mural. All rights reserved.
              </p>
              <p className="text-gray-400 text-xs mt-1 tempo-responsive">
                Made with love for music lovers
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
};

export default MusicMural;