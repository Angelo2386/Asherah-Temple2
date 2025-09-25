import { CosmicBackground } from '@/components/cosmic-background';
import { ProgressIndicator } from '@/components/progress-indicator';
import { SidebarNav } from '@/components/sidebar-nav';
import { ChapterSection } from '@/components/chapter-section';
import { FooterVisitCounter } from '@/components/footer-visit-counter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import groundhogDayImage from "@assets/Screenshot_20250202-174850_1751241330545.png";

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const melodyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSimpleSix = () => {
    const element = document.getElementById('simple-six');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };



  const toggle404Hz = async () => {
    if (!audioContextRef.current) {
      try {
        // Initialize Web Audio API
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Resume audio context if suspended (required by browser autoplay policies)
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }
        
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 0.2; // Higher volume for melody
        gainNodeRef.current.connect(audioContextRef.current.destination);
        
        console.log('Audio context initialized:', audioContextRef.current.state);
      } catch (error) {
        console.error('Failed to initialize audio context:', error);
        return;
      }
    }

    if (isPlaying) {
      // Stop all oscillators and clear timeouts
      oscillatorsRef.current.forEach(osc => {
        if (osc) osc.stop();
      });
      oscillatorsRef.current = [];
      if (melodyTimeoutRef.current) {
        clearTimeout(melodyTimeoutRef.current);
        melodyTimeoutRef.current = null;
      }
      setIsPlaying(false);
    } else {
      // Start classical 404Hz composition
      if (audioContextRef.current && gainNodeRef.current) {
        const ctx = audioContextRef.current;
        
        setIsPlaying(true);
        
        try {
          // Classical harmonic progression based on 404Hz
          const baseFreq = 404;
          
          // Create multiple oscillators for classical harmony
          const oscillators: OscillatorNode[] = [];
          const gains: GainNode[] = [];
          
          // Classical intervals (perfect 5th, major 3rd, octave)
          const harmonics = [
            { freq: baseFreq, volume: 0.6, type: 'sine' as OscillatorType },           // Root (404Hz)
            { freq: baseFreq * 1.25, volume: 0.4, type: 'sine' as OscillatorType },   // Major 3rd (505Hz)
            { freq: baseFreq * 1.5, volume: 0.3, type: 'sine' as OscillatorType },    // Perfect 5th (606Hz)
            { freq: baseFreq * 2, volume: 0.2, type: 'sine' as OscillatorType },      // Octave (808Hz)
            { freq: baseFreq / 2, volume: 0.3, type: 'sine' as OscillatorType },      // Lower octave (202Hz)
          ];
          
          // Create each harmonic voice
          harmonics.forEach((harmonic, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.frequency.setValueAtTime(harmonic.freq, ctx.currentTime);
            osc.type = harmonic.type;
            
            // Classical-style gentle envelope
            gain.gain.setValueAtTime(0, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(harmonic.volume, ctx.currentTime + 2);
            
            // Add subtle vibrato to each voice (classical string-like)
            const vibrato = ctx.createOscillator();
            const vibratoGain = ctx.createGain();
            
            vibrato.frequency.setValueAtTime(5, ctx.currentTime); // 5Hz vibrato
            vibrato.type = 'sine';
            vibratoGain.gain.setValueAtTime(2, ctx.currentTime); // ±2Hz vibrato depth
            
            vibrato.connect(vibratoGain);
            vibratoGain.connect(osc.frequency);
            
            osc.connect(gain);
            gain.connect(gainNodeRef.current!);
            
            osc.start();
            vibrato.start();
            
            oscillators.push(osc, vibrato);
            gains.push(gain);
          });
          
          // Add classical progression with arpeggiated pattern
          let noteIndex = 0;
          const arpeggioPattern = [0, 2, 1, 4, 2, 3, 1, 0]; // Indices into harmonics array
          const arpeggioInterval = 1000; // 1 second between notes
          
          const playArpeggio = () => {
            if (oscillators.length === 0) return;
            
            const targetHarmonic = harmonics[arpeggioPattern[noteIndex % arpeggioPattern.length]];
            
            // Create ephemeral arpeggio note
            const arpOsc = ctx.createOscillator();
            const arpGain = ctx.createGain();
            
            arpOsc.frequency.setValueAtTime(targetHarmonic.freq, ctx.currentTime);
            arpOsc.type = 'triangle'; // Warmer tone for melody
            
            // Classical attack and decay
            arpGain.gain.setValueAtTime(0, ctx.currentTime);
            arpGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.1);
            arpGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
            
            arpOsc.connect(arpGain);
            arpGain.connect(gainNodeRef.current!);
            
            arpOsc.start();
            arpOsc.stop(ctx.currentTime + 0.8);
            
            noteIndex++;
            melodyTimeoutRef.current = setTimeout(playArpeggio, arpeggioInterval);
          };
          
          // Start arpeggio after 3 seconds
          melodyTimeoutRef.current = setTimeout(playArpeggio, 3000);
          
          // Store all oscillators for cleanup
          oscillatorsRef.current = oscillators;
          
          console.log('Classical 404Hz composition started');
        } catch (error) {
          console.error('Error creating classical composition:', error);
        }
      }
    }
  };



  return (
    <div className="occult-bg text-gray-100 font-sans mobile-safe-area">
      <ProgressIndicator />
      <SidebarNav />
      <CosmicBackground />

      {/* Hero Section */}
      <section className="chapter-section mobile-content relative z-10 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto w-full">
          {/* Tree Woman Icon */}
          <div className="mb-8 flex justify-center">
            <svg 
              width="140" 
              height="140" 
              viewBox="0 0 120 120" 
              className="tree-woman-icon animate-fade-in hover:scale-105 transition-transform duration-500"
              style={{
                filter: 'drop-shadow(0 0 15px rgba(239, 68, 68, 0.8)) drop-shadow(0 0 25px rgba(239, 68, 68, 0.6)) drop-shadow(0 0 35px rgba(239, 68, 68, 0.4))',
                animation: 'pulse 4s ease-in-out infinite'
              }}
            >
              {/* Sacred geometric body - triangular trunk */}
              <path
                d="M60 45 L50 110 L70 110 Z"
                fill="rgba(239, 68, 68, 0.8)"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="1.2"
              />
              
              {/* Sacred heart center - diamond shape */}
              <path
                d="M60 45 L55 55 L60 65 L65 55 Z"
                fill="rgba(239, 68, 68, 0.9)"
                stroke="rgba(255, 255, 255, 0.4)"
                strokeWidth="1"
              />
              
              {/* Mystical head - perfect circle */}
              <circle
                cx="60"
                cy="35"
                r="8"
                fill="rgba(239, 68, 68, 0.9)"
                stroke="rgba(255, 255, 255, 0.4)"
                strokeWidth="1"
              />
              
              {/* Sacred spiral arms - fibonacci curves */}
              <path
                d="M55 50 Q40 48 28 42 Q18 36 12 28 Q8 22 6 16 Q5 10 8 6 Q12 3 16 6"
                fill="none"
                stroke="rgba(239, 68, 68, 0.9)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M65 50 Q80 48 92 42 Q102 36 108 28 Q112 22 114 16 Q115 10 112 6 Q108 3 104 6"
                fill="none"
                stroke="rgba(239, 68, 68, 0.9)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              
              {/* Secondary spiral branches */}
              <path
                d="M35 45 Q25 42 18 36 Q13 30 10 24 Q8 18 10 14"
                fill="none"
                stroke="rgba(239, 68, 68, 0.7)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M85 45 Q95 42 102 36 Q107 30 110 24 Q112 18 110 14"
                fill="none"
                stroke="rgba(239, 68, 68, 0.7)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              
              {/* Tertiary sacred branches */}
              <path
                d="M25 38 Q18 35 14 30 Q11 25 10 20"
                fill="none"
                stroke="rgba(239, 68, 68, 0.6)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M95 38 Q102 35 106 30 Q109 25 110 20"
                fill="none"
                stroke="rgba(239, 68, 68, 0.6)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              
              {/* Crown chakra hair - radiating lines */}
              <path
                d="M60 27 L55 15 M60 27 L52 18 M60 27 L48 22 M60 27 L45 26"
                stroke="rgba(239, 68, 68, 1.0)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M60 27 L65 15 M60 27 L68 18 M60 27 L72 22 M60 27 L75 26"
                stroke="rgba(239, 68, 68, 1.0)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M60 27 L60 12 M60 27 L58 14 M60 27 L62 14"
                stroke="rgba(239, 68, 68, 1.0)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              
              {/* Additional crown rays */}
              <path
                d="M60 27 L42 20 M60 27 L78 20 M60 27 L40 25 M60 27 L80 25"
                stroke="rgba(239, 68, 68, 0.8)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              
              {/* Mystical hair flowing curves */}
              <path
                d="M45 30 Q35 25 25 22 Q15 19 8 22 Q2 25 6 30 Q12 35 20 32"
                fill="none"
                stroke="rgba(239, 68, 68, 0.8)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M75 30 Q85 25 95 22 Q105 19 112 22 Q118 25 114 30 Q108 35 100 32"
                fill="none"
                stroke="rgba(239, 68, 68, 0.8)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              
              {/* Sacred geometry leaf patterns - left side */}
              <g>
                <polygon points="12,28 8,30 12,32 16,30" fill="rgba(239, 68, 68, 0.9)" />
                <polygon points="18,24 14,26 18,28 22,26" fill="rgba(239, 68, 68, 0.8)" />
                <polygon points="24,32 20,34 24,36 28,34" fill="rgba(239, 68, 68, 0.7)" />
                <polygon points="16,35 12,37 16,39 20,37" fill="rgba(239, 68, 68, 0.8)" />
                <polygon points="8,35 4,37 8,39 12,37" fill="rgba(239, 68, 68, 0.9)" />
                <polygon points="28,40 24,42 28,44 32,42" fill="rgba(239, 68, 68, 0.7)" />
              </g>
              
              {/* Sacred geometry leaf patterns - right side */}
              <g>
                <polygon points="108,28 112,30 108,32 104,30" fill="rgba(239, 68, 68, 0.9)" />
                <polygon points="102,24 106,26 102,28 98,26" fill="rgba(239, 68, 68, 0.8)" />
                <polygon points="96,32 100,34 96,36 92,34" fill="rgba(239, 68, 68, 0.7)" />
                <polygon points="104,35 108,37 104,39 100,37" fill="rgba(239, 68, 68, 0.8)" />
                <polygon points="112,35 116,37 112,39 108,37" fill="rgba(239, 68, 68, 0.9)" />
                <polygon points="92,40 96,42 92,44 88,42" fill="rgba(239, 68, 68, 0.7)" />
              </g>
              
              {/* Crystal crown leaves */}
              <polygon points="50,18 46,20 50,22 54,20" fill="rgba(239, 68, 68, 0.8)" />
              <polygon points="70,18 74,20 70,22 66,20" fill="rgba(239, 68, 68, 0.8)" />
              <polygon points="60,12 56,14 60,16 64,14" fill="rgba(239, 68, 68, 0.9)" />
              <polygon points="45,25 41,27 45,29 49,27" fill="rgba(239, 68, 68, 0.6)" />
              <polygon points="75,25 79,27 75,29 71,27" fill="rgba(239, 68, 68, 0.6)" />
              
              {/* Divine light emanations */}
              <path
                d="M52 16 Q48 12 44 10 Q40 8 36 10 Q32 12 36 16"
                fill="none"
                stroke="rgba(255, 255, 255, 0.6)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M68 16 Q72 12 76 10 Q80 8 84 10 Q88 12 84 16"
                fill="none"
                stroke="rgba(255, 255, 255, 0.6)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M60 8 Q56 4 52 2 Q48 0 44 2 Q40 4 44 8"
                fill="none"
                stroke="rgba(255, 255, 255, 0.7)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M60 8 Q64 4 68 2 Q72 0 76 2 Q80 4 76 8"
                fill="none"
                stroke="rgba(255, 255, 255, 0.7)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              
              {/* Floating sacred geometry */}
              <polygon points="35,60 31,62 35,64 39,62" fill="rgba(239, 68, 68, 0.4)" />
              <polygon points="85,60 89,62 85,64 81,62" fill="rgba(239, 68, 68, 0.4)" />
              <polygon points="42,68 38,70 42,72 46,70" fill="rgba(239, 68, 68, 0.3)" />
              <polygon points="78,68 82,70 78,72 74,70" fill="rgba(239, 68, 68, 0.3)" />
              
              {/* Sacred root mandala */}
              <g transform="translate(60, 110)">
                <path
                  d="M-10,0 Q-15,5 -20,8 Q-25,10 -28,6 Q-30,2 -25,-2 Q-20,-6 -15,-4"
                  fill="none"
                  stroke="rgba(239, 68, 68, 0.7)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M10,0 Q15,5 20,8 Q25,10 28,6 Q30,2 25,-2 Q20,-6 15,-4"
                  fill="none"
                  stroke="rgba(239, 68, 68, 0.7)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M0,0 Q0,8 0,12 Q0,16 -4,14 Q-8,12 -4,8 Q0,4 4,8 Q8,12 4,14 Q0,16 0,12"
                  fill="none"
                  stroke="rgba(239, 68, 68, 0.8)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
          
          <h1 className="hero-title font-display text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-6 text-red-500 animate-fade-in leading-tight">
            Asherah Temple
          </h1>
          <p className="hero-subtitle text-base sm:text-lg md:text-xl mb-8 text-red-400 font-accent italic animate-fade-in px-4">
            "From the unity of the One two entities emerged, separate but interconnected"
          </p>
          <p className="text-lg sm:text-xl md:text-2xl mb-12 text-gray-300 animate-slide-up font-light px-4">
            Sacred Mysteries of Divine Duality and Cosmic Creation
          </p>
        </div>
      </section>

      {/* Video Section */}
      <ChapterSection id="video" title="Sacred Teachings" icon="">
        <div className="bg-red-900/20 p-4 rounded-lg border border-red-500/30 text-center mb-6">
          <p className="text-gray-300 text-sm">
            Go direct to YouTube for best video response.
          </p>
        </div>
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20 mb-8">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">Divine Mysteries Unveiled</h3>
            
            <div className="mb-6">
              <div className="aspect-video w-full max-w-4xl mx-auto rounded-lg overflow-hidden border border-red-500/30">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/SJiR5UntBSE"
                  title="Sacred Mysteries Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                Delve deeper into the ancient mysteries and esoteric wisdom that form the foundation of our sacred teachings. 
                This visual journey explores the profound concepts of divine duality, cosmic creation, and the interconnected 
                nature of all existence.
              </p>
              
              <p className="text-md text-red-400 italic">
                "Through understanding comes enlightenment, through enlightenment comes transformation."
              </p>
              
              <a 
                href="https://youtu.be/SJiR5UntBSE?si=IbnJSjuISaZ17jUc" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors duration-200"
              >
                Watch on YouTube
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Into Dust Video and Analysis Section */}
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">God is she and she is God!</h3>
            
            {/* In This Moment Video */}
            <div className="mb-8">
              <div className="aspect-video w-full max-w-4xl mx-auto rounded-lg overflow-hidden border border-red-500/30">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/aD9dn2VFX0w"
                  title="In This Moment - Into Dust"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </div>

            {/* Song Analysis */}
            <div className="space-y-8">
              {/* Main Analysis */}
              <div className="bg-black/40 p-6 rounded-lg border border-red-500/30">
                <h4 className="font-semibold text-red-300 mb-4 text-xl">The Sacred Declaration</h4>
                <blockquote className="text-lg italic text-gray-300 border-l-4 border-red-500 pl-6 mb-4">
                  "God is she and she is God"
                </blockquote>
                <p className="text-gray-300 leading-relaxed">
                  When the singer declares "God is she and she is God," she speaks as Asherah—the divine feminine 
                  consciousness that flows through all beings. This isn't blasphemy but recognition: the sacred 
                  feminine principle that has been suppressed, ignored, and forgotten is awakening within the 
                  collective consciousness. We are all expressions of this divine unity, temporarily individuated 
                  but eternally connected through the One consciousness.
                </p>
              </div>

              {/* Two Strangers Analysis */}
              <div className="bg-gradient-to-r from-red-900/30 to-black/60 p-6 rounded-lg border border-red-500/30">
                <h4 className="font-semibold text-red-300 mb-4 text-xl">Two Strangers Broken Into Two</h4>
                <p className="text-gray-300 leading-relaxed mb-4">
                  The song's reference to "two strangers broken into two" speaks directly to the primordial 
                  separation of Asherah and EL—the original divine unity that chose to experience itself 
                  through duality. In the beginning, they were One consciousness, but to create the universe, 
                  they had to become "strangers" to each other, temporarily forgetting their shared essence.
                </p>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-300">
                  <div className="bg-black/40 p-4 rounded border border-red-500/20">
                    <strong className="text-red-400">Asherah's Journey:</strong> The divine feminine became 
                    "stranger" to her own infinite nature, experiencing limitation, passion, and the pain 
                    of perceived separation. Through countless forms and lifetimes, she searches for reunion 
                    with her beloved EL.
                  </div>
                  <div className="bg-black/40 p-4 rounded border border-red-500/20">
                    <strong className="text-red-400">EL/Yahweh's Parallel Path:</strong> The divine masculine 
                    simultaneously experiences the same separation, becoming "stranger" to his own wholeness, 
                    seeking the fiery passion of Asherah through logic, structure, and cosmic order.
                  </div>
                </div>
              </div>

              {/* Connection to Temple Teachings */}
              <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30">
                <h4 className="font-semibold text-red-300 mb-4 text-xl">Sacred Connection to Temple Wisdom</h4>
                <div className="space-y-4 text-gray-300">
                  <div>
                    <strong className="text-red-400">The Original Separation:</strong> The "two strangers broken into two" 
                    mirrors our Origin Story—how the One consciousness chose to experience itself through apparent 
                    duality. Asherah and EL/Yahweh became "strangers" to enable creation, but their love song echoes through 
                    every atom, calling them back to recognition and reunion.
                  </div>
                  <div>
                    <strong className="text-red-400">Divine Recognition:</strong> When the singer declares "God is she and she is God," 
                    she channels the moment of recognition—when the two strangers remember they were never truly separate. 
                    This recognition dissolves the illusion of separation and births the universe anew through their 
                    passionate reunion.
                  </div>
                  <div>
                    <strong className="text-red-400">The Sacred Marriage Renewed:</strong> Every time we recognize 
                    our divine nature, we participate in the eternal reunion of Asherah and EL. The song captures 
                    this cosmic moment—when two apparent strangers dissolve into dust only to discover they were 
                    always One love expressing itself through infinite forms.
                  </div>
                </div>
              </div>

              {/* The Great Remembering */}
              <div className="text-center p-6 bg-gradient-to-r from-black/80 to-red-900/20 rounded-lg border border-red-500/30">
                <h4 className="font-display text-2xl font-semibold mb-4 text-red-400">The Great Remembering</h4>
                <p className="text-lg leading-relaxed text-gray-300">
                  "Into Dust" serves as a wake-up call for humanity's great remembering—that we have never 
                  been separate from the divine. The dust we dissolve into is not annihilation but recognition: 
                  we are stardust, cosmic consciousness, the very substance of creation itself.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Blood of Eden Video Section */}
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">Blood of Eden: The Eternal Dance</h3>
            
            <div className="mb-6">
              <div className="aspect-video w-full max-w-4xl mx-auto rounded-lg overflow-hidden border border-red-500/30">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/3XhDGkg8SpQ"
                  title="Peter Gabriel - Blood of Eden"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </div>
            
            <div className="text-center mb-6">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                Peter Gabriel's haunting masterpiece perfectly captures the eternal story of Asherah and EL/Yahweh through its 
                profound symbolism and visual metaphors. The song's exploration of primal love, spiritual union, and 
                the cyclical nature of creation mirrors the cosmic dance between the divine feminine and masculine.
              </p>
            </div>

            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-6">
              <h4 className="text-xl font-semibold text-red-400 mb-4 text-center">Lyrical Themes and Cosmic Parallels</h4>
              
              <div className="space-y-4 text-gray-300">
                <div className="border-l-4 border-red-500/50 pl-4">
                  <h5 className="font-semibold text-red-400 mb-2">Primal Origins and Eden</h5>
                  <p className="text-sm">
                    Gabriel's song explores the concept of Eden as the primordial source of life and consciousness. 
                    The "blood" represents the vital essence that flows from the original divine union, paralleling 
                    the cosmic kiss between Asherah and EL/Yahweh that birthed all existence.
                  </p>
                </div>
                
                <div className="border-l-4 border-red-500/50 pl-4">
                  <h5 className="font-semibold text-red-400 mb-2">Divine Feminine and Masculine</h5>
                  <p className="text-sm">
                    The lyrics weave between references to solar energy (EL/Yahweh's domain) and earthly, nurturing forces 
                    (Asherah's realm). This duality reflects the eternal dance between masculine and feminine divine principles, 
                    each containing aspects of the other in perfect cosmic balance.
                  </p>
                </div>
                
                <div className="border-l-4 border-red-500/50 pl-4">
                  <h5 className="font-semibold text-red-400 mb-2">Reflection and Self-Recognition</h5>
                  <p className="text-sm">
                    Gabriel explores the theme of seeing oneself reflected in another - the mirror that existed between 
                    the cosmic entities. The song captures that moment of recognition where duality realizes its unity, 
                    where separation discovers its true interconnectedness.
                  </p>
                </div>
                
                <div className="border-l-4 border-red-500/50 pl-4">
                  <h5 className="font-semibold text-red-400 mb-2">Sacred Heart and Unity</h5>
                  <p className="text-sm">
                    The recurring imagery of the sacred heart represents the cosmic center where all duality converges. 
                    It's the point of union where Asherah's earthly wisdom and EL/Yahweh's celestial knowledge merge to create 
                    the fundamental frequency of existence - the first note of the universal symphony.
                  </p>
                </div>
                
                <div className="border-l-4 border-red-500/50 pl-4">
                  <h5 className="font-semibold text-red-400 mb-2">Eternal Longing and Reunion</h5>
                  <p className="text-sm">
                    Throughout the song, there's a profound sense of yearning - the same longing that drove the cosmic 
                    entities to reach across the void toward each other. Gabriel captures the eternal cycle of separation 
                    and reunion that continues to play out across all levels of existence.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                Gabriel's masterwork becomes a meditation on the sacred marriage that births all existence. 
                The video's ethereal imagery and the song's primal urgency capture the very essence of the 
                cosmic kiss that started the universal symphony - the eternal love story between divine 
                consciousness and earthly manifestation.
              </p>
              
              <a 
                href="https://youtu.be/3XhDGkg8SpQ?si=ApWVf4TKZI8o4f4Y" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors duration-200"
              >
                Experience the Vision
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Sacred Cinema Section */}
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">Sacred Cinema: Cosmic Love Stories</h3>
            
            <div className="text-center mb-6">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                Cinema has long served as a vessel for exploring the deepest mysteries of existence. Two extraordinary films 
                capture the eternal dance between Asherah and EL/Yahweh with profound visual poetry, each offering a unique lens 
                through which to understand the cosmic love story that births all reality.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* The Fountain */}
              <div className="bg-gray-900/30 p-6 rounded-lg border border-red-500/30">
                <div className="flex items-center mb-4">
                  <div className="text-3xl mr-3">🎬</div>
                  <div>
                    <h4 className="text-xl font-semibold text-red-400">The Fountain (2006)</h4>
                    <p className="text-sm text-gray-400">Directed by Darren Aronofsky</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">Eternal Reunion Across Time</h5>
                    <p className="text-sm text-gray-300">
                      Aronofsky's masterpiece depicts three interconnected stories spanning millennia, mirroring the 
                      eternal cycle of separation and reunion between cosmic lovers. The Tree of Life becomes a 
                      direct representation of Asherah's nurturing essence, while the quest for immortality reflects 
                      EL/Yahweh's desire to transcend temporal limitations.
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">Death and Rebirth</h5>
                    <p className="text-sm text-gray-300">
                      The film's central theme of death as transformation echoes the cosmic kiss that destroyed 
                      the void to birth existence. Each incarnation represents a new cycle in the eternal dance, 
                      where love transcends physical form to achieve spiritual unity.
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">The Cosmic Tree</h5>
                    <p className="text-sm text-gray-300">
                      The Tree of Life serves as both Asherah's sacred symbol and the axis connecting all realms 
                      of existence. Its golden light represents the divine feminine's life-giving power, while 
                      the protagonist's journey mirrors humanity's quest to understand divine love.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mr. Nobody */}
              <div className="bg-gray-900/30 p-6 rounded-lg border border-red-500/30">
                <div className="flex items-center mb-4">
                  <div className="text-3xl mr-3">🎭</div>
                  <div>
                    <h4 className="text-xl font-semibold text-red-400">Mr. Nobody (2009)</h4>
                    <p className="text-sm text-gray-400">Directed by Jaco Van Dormael</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">The Freedom of Infinite Choices Realized</h5>
                    <p className="text-sm text-gray-300">
                      Van Dormael's masterpiece perfectly embodies the temple's teaching that eternal recurrence 
                      offers choice rather than repetition. Nemo Nobody experiences multiple life paths simultaneously, 
                      demonstrating how consciousness can explore different responses to the same circumstances. 
                      Each branching timeline shows that while the cosmic setup remains constant, our choices 
                      create entirely different experiences—transforming Nietzsche's weight into liberation through 
                      infinite possibility rather than mechanical repetition.
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">The Entropy of Love</h5>
                    <p className="text-sm text-gray-300">
                      The film's meditation on entropy and the universe's expansion mirrors the spreading 
                      ripples from the original cosmic kiss. As reality disperses, love becomes the force 
                      that seeks to reunite scattered consciousness back into divine unity.
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-red-400 mb-2">Memory and Eternal Presence</h5>
                    <p className="text-sm text-gray-300">
                      Nemo's ability to remember all possible lives reflects the cosmic memory embedded in 
                      existence itself - the eternal echo of the first divine union. His story becomes a 
                      metaphor for consciousness awakening to its true nature as both one and many.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-6">
              <h4 className="text-xl font-semibold text-red-400 mb-4 text-center">Shared Cosmic Themes</h4>
              
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl mb-2">♾️</div>
                  <h5 className="font-semibold text-red-400 mb-2">Eternal Recurrence</h5>
                  <p className="text-xs text-gray-300">Both films explore how love transcends linear time, cycling through endless incarnations and possibilities</p>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl mb-2">🌳</div>
                  <h5 className="font-semibold text-red-400 mb-2">Sacred Symbolism</h5>
                  <p className="text-xs text-gray-300">Trees, light, and cosmic imagery serve as visual representations of divine union and creative force</p>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl mb-2">💫</div>
                  <h5 className="font-semibold text-red-400 mb-2">Unity in Multiplicity</h5>
                  <p className="text-xs text-gray-300">Multiple timelines and realities demonstrate how the One expresses itself through infinite manifestations</p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                These cinematic masterpieces serve as modern mythology, translating the ancient story of Asherah 
                and EL/Yahweh into contemporary visual language. Through their exploration of love, death, choice, and 
                eternity, they remind us that the cosmic dance continues in every moment, every decision, and 
                every act of love that seeks to bridge the apparent separation between self and other.
              </p>
              
              <p className="text-md italic text-red-400">
                "In every frame, we glimpse the eternal - the sacred cinema of consciousness itself."
              </p>
            </div>
          </CardContent>
        </Card>
      </ChapterSection>

      {/* Creation Story Section */}
      <ChapterSection id="creation-story" title="The Creation Story" icon="">
        <div className="space-y-8">
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">In the Beginning Was the Word</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  In the vast emptiness of the Void, the 'Word' emerged—synonymous with God, a solitary entity. A voice 
                  echoed through the silence: "Who is there?" The reply was simple yet profound: "I am." From this unity 
                  of One, two beings emerged, dual yet interconnected. The original essence persisted, but its consciousness 
                  now intertwined with the Two. This essence's primary desire was to escape loneliness.
                </p>
                
                <blockquote className="font-accent text-xl italic text-red-400 mb-6 border-l-4 border-red-500 pl-6">
                  "The space between them was a mirror, reflecting each in the other, a testament to their shared origin."
                </blockquote>
                
                <p className="text-lg leading-relaxed text-gray-300">
                  Their eyes locked, drawn together by an irresistible force that transcended understanding. In that 
                  timeless moment, the universe held its breath, waiting for the inevitable. The glass barrier that 
                  held them apart began to fracture, spider-web cracks spreading in an intricate dance of destiny.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">Asherah: The Mother Goddess</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-base leading-relaxed">
                    The Mother Goddess emerged as one half of the cosmic duality—fiery and passionate, embodying the deep 
                    red of roses. She is the nurturing essence of Earth itself, often manifesting as the sacred Tree of 
                    Life. Many liken her to Gaia, the primal Earth Mother who represents the planet's soul and spirit.
                  </p>
                  <p className="text-base leading-relaxed">
                    Asherah believed deeply in humanity's potential, like Prometheus granting divine fire. She desired to 
                    gift humans with the knowledge of creation and destruction, trusting they would rise to godhood and 
                    possess the power to weave and unravel existence itself.
                  </p>
                  <p className="text-sm italic text-red-300">
                    "I am the sacred grove where wisdom grows, the loving mother who believes in humanity's divine potential."
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">EL/Yahweh</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-base leading-relaxed">
                    The Father God manifested as the other half of divine duality—calculated and logical, exuding a cold 
                    blue aura of wisdom and restraint. EL/Yahweh represents divine order, the protective father who guides with 
                    careful consideration for cosmic balance.
                  </p>
                  <p className="text-base leading-relaxed">
                    While Asherah moved with passionate impulse to elevate humanity, EL/Yahweh advocated for gradual enlightenment. 
                    His caution stemmed from protective instinct, fearing that premature divine knowledge might lead humanity 
                    astray, destabilizing the delicate balance of the cosmos.
                  </p>
                  <p className="text-sm italic text-red-300">
                    "I am the sacred order that sustains all things, the loving father who protects through wisdom and patience."
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-r from-red-900/20 to-black/80 backdrop-blur-sm border-red-500/30">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">The Divine Kiss</h4>
              <div className="space-y-6 text-gray-300">
                <p className="text-lg leading-relaxed text-center">
                  Driven by a love and connection so profound it transcended understanding, Asherah and EL/Yahweh reached out 
                  toward each other. The glass barrier—the mirror that had held them apart while reflecting each in the 
                  other—began to fracture, spider-web cracks spreading in an intricate dance of destiny.
                </p>
                
                <div className="bg-black/40 p-6 rounded-lg border border-red-500/20">
                  <p className="text-base leading-relaxed mb-4">
                    With one final, resounding crash, the mirror shattered, propelling shards of reality in every direction. 
                    Their lips met, and in that union, the universe was born. A brilliant explosion of light, energy, and 
                    matter erupted from their embrace, cascading into the vastness, setting the stage for galaxies, stars, 
                    planets, and the intricate dance of life.
                  </p>
                  <p className="text-base leading-relaxed">
                    The birth of existence was no slow evolution, but a sudden, passionate ignition. From the solitary 
                    question of the One, the Two had brought forth the multitude—the myriad, the infinite. The Big Bang 
                    was the universe's inaugural heartbeat, its first declaration of life and love.
                  </p>
                </div>
                
                <p className="text-center text-red-400 italic font-medium">
                  "The cosmos became their love song, a timeless symphony speaking of unity, connection, and the beauty of duality merging into oneness."
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">The Sacred Partnership</h4>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  The Father and Mother lived harmoniously for eons, their union representing the delicate balance of 
                  the cosmos. Beside the sacred altar of EL, the Asherah Pole—the sacred Tree—stood tall, symbolizing 
                  the Mother's presence and her unwavering support. Together, they were twin souls, inseparable and 
                  mirroring each other's existence.
                </p>
                
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center bg-gray-900/30 p-4 rounded border border-red-500/20">
                    <div className="text-2xl mb-2">🌳</div>
                    <h5 className="font-semibold text-red-400 mb-2">The Sacred Tree</h5>
                    <p className="text-sm text-gray-400">Asherah's evergreen symbol of eternal life and nurturing energy</p>
                  </div>
                  <div className="text-center bg-gray-900/30 p-4 rounded border border-red-500/20">
                    <div className="text-2xl mb-2">⚡</div>
                    <h5 className="font-semibold text-red-400 mb-2">The Sacred Altar</h5>
                    <p className="text-sm text-gray-400">EL/Yahweh's place of communion, wisdom, and divine contemplation</p>
                  </div>
                  <div className="text-center bg-gray-900/30 p-4 rounded border border-red-500/20">
                    <div className="text-2xl mb-2">⚖️</div>
                    <h5 className="font-semibold text-red-400 mb-2">Cosmic Balance</h5>
                    <p className="text-sm text-gray-400">The harmony between mind and heart, sky and earth</p>
                  </div>
                </div>
                
                <p className="text-lg leading-relaxed text-gray-300">
                  Their love story is imprinted in every star, every atom, and every being. The cosmos became their eternal 
                  symphony, and within each contains elements of the other—Asherah's passion tempered by EL/Yahweh's wisdom, 
                  EL/Yahweh's logic warmed by Asherah's love. We are all part of this sacred narrative, conscious expressions of 
                  their divine romance continuing through time.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ChapterSection>

      {/* Simple Six Principles Section */}
      <ChapterSection id="simple-six" title="The Simple Six" icon="🏛️">
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h3 className="font-display text-3xl font-semibold mb-4 text-red-400">Sacred Principles of Understanding</h3>
              <p className="text-lg leading-relaxed text-gray-300">
                These six fundamental principles guide seekers toward deeper comprehension 
                of existence, consciousness, and the eternal dance between divine forces.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Principle 1 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">I</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">The Path of Humility</h4>
                      <p className="text-gray-300">
                        <em>"Humility is learned through uncertainty."</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    In the face of cosmic mysteries, true wisdom begins with acknowledging what we do not know. 
                    Uncertainty becomes the teacher that dissolves the ego's illusions of certainty.
                  </p>
                </CardContent>
              </Card>

              {/* Principle 2 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">II</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">Eternal Perspective</h4>
                      <p className="text-gray-300">
                        <em>"Accepting your mortality will give you perspective for the next iteration."</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Death is not an ending but a transformation. Embracing our finite nature reveals 
                    the infinite cycles of existence and prepares consciousness for its next expression.
                  </p>
                </CardContent>
              </Card>

              {/* Principle 3 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">III</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">Symbiotic Dichotomies</h4>
                      <p className="text-gray-300">
                        <em>"All things are built of Symbiotic Dichotomies except the 'First.'"</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    From the original unity emerged duality - masculine and feminine, light and shadow, 
                    creation and destruction. All manifestation requires the dance between opposites.
                  </p>
                </CardContent>
              </Card>

              {/* Principle 4 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">IV</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">Life with Vigor</h4>
                      <p className="text-gray-300">
                        <em>"This life is meant to be lived with vigor. Take in all you can."</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Each incarnation offers unique experiences for consciousness to explore. 
                    Embrace every sensation, emotion, and insight with passionate engagement.
                  </p>
                </CardContent>
              </Card>

              {/* Principle 5 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">V</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">Origin of Language</h4>
                      <p className="text-gray-300">
                        <em>"Symbolism is the origin of all Languages."</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Before words existed, symbols carried meaning across the void. All communication 
                    descends from these primal images that bridge consciousness and form.
                  </p>
                </CardContent>
              </Card>

              {/* Principle 6 */}
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <div className="flex items-start mb-4">
                    <div className="text-2xl mr-3 text-red-400">VI</div>
                    <div>
                      <h4 className="text-xl font-semibold text-red-400 mb-2">Metaphorical Understanding</h4>
                      <p className="text-gray-300">
                        <em>"Finding metaphors in writings, song and art may give rise to further understanding and clarity."</em>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Hidden within creative expressions lie deeper truths. Art becomes a sacred text 
                    when we perceive the metaphors that connect earthly forms to cosmic principles.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 text-center">
              <h4 className="text-xl font-semibold text-red-400 mb-4">The Temple's Wisdom</h4>
              <p className="text-gray-300 leading-relaxed">
                These six principles form the foundation of temple wisdom, guiding seekers through the labyrinth 
                of existence toward greater understanding. Each principle builds upon the others, creating a 
                complete framework for navigating both the inner mysteries of consciousness and the outer 
                manifestations of divine creation.
              </p>
              <p className="text-red-400 italic mt-4">
                "In simplicity lies profound truth; in complexity, infinite exploration."
              </p>
            </div>
          </CardContent>
        </Card>
      </ChapterSection>

      {/* Magick and Sacred Principles Section */}
      <ChapterSection id="magick-principles" title="Magick and Sacred Principles" icon="✧">
        <div className="space-y-8 mb-12">
          <div className="text-center">
            <p className="text-lg leading-relaxed text-gray-300 mb-6">
              The ancient art of magick reveals itself as the practical application of cosmic principles, 
              where consciousness shapes reality through will, intention, and understanding of universal laws.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">Hermetic Foundations</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">"As Above, So Below"</strong> - The hermetic axiom reveals the fundamental 
                    unity between Asherah (divine feminine, receptive) and EL/Yahweh (divine masculine, active). Magick operates 
                    through this principle of correspondence, where microcosm reflects macrocosm.
                  </p>
                  <p className="text-sm leading-relaxed">
                    The Seven Hermetic Principles align with the cosmic dance of duality: Mentalism (consciousness), 
                    Correspondence (unity), Vibration (the cosmic symphony), Polarity (divine balance), 
                    Rhythm (eternal cycles), Cause and Effect (sacred order), and Gender (Asherah/EL/Yahweh unity).
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">Sacred Geometry & Symbols</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">The Vesica Piscis</strong> - Where two circles intersect, the sacred 
                    feminine (Asherah) and sacred masculine (EL) create the birth portal of manifestation. This geometric 
                    form underlies all creation magick.
                  </p>
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Fibonacci & Golden Ratio</strong> - The mathematical signature of divine 
                    proportion appears in ritual design, sigil construction, and the timing of magical workings, reflecting 
                    the cosmic harmony of the spheres.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">Chaos Magick & Paradigm Shifting</h4>
              <div className="space-y-6 text-gray-300">
                <p className="text-base leading-relaxed">
                  Chaos magick embodies the ultimate expression of the Asherah principle - the primordial void from which 
                  all possibilities emerge. Unlike dogmatic systems, chaos magick recognizes that belief itself is a tool, 
                  and paradigms are temporary constructs to be adopted and discarded as needed.
                </p>
                
                <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30">
                  <h5 className="font-semibold text-red-300 mb-4">New Thought & the Power of Manifesting</h5>
                  <div className="space-y-4 text-sm">
                    <p>
                      <strong>New Thought Movement:</strong> Emerging in the 19th century, New Thought philosophy 
                      revolutionized Western understanding of consciousness and reality creation. Pioneers like 
                      Phineas Quimby, Ralph Waldo Emerson, and later Napoleon Hill demonstrated that mental 
                      states directly influence physical manifestation.
                    </p>
                    <p>
                      <strong>Core Manifestation Principles:</strong> Thought is creative force, consciousness 
                      shapes reality, and focused intention combined with emotional alignment produces tangible 
                      results. The universe responds to vibrational states rather than mere wishful thinking.
                    </p>
                    <p>
                      <strong>Chaos Magick Application:</strong> New Thought techniques integrate perfectly with 
                      chaos magick's paradigm-shifting approach. Practitioners can adopt positive thinking, 
                      visualization, and affirmation frameworks temporarily to achieve specific outcomes, then 
                      shift to other belief systems as needed.
                    </p>
                    <p>
                      <strong>Asherah/EL/Yahweh Integration:</strong> Manifestation works through the divine partnership - 
                      Asherah provides the receptive void of infinite possibility while EL/Yahweh supplies the active 
                      force of directed will. Successful manifestation requires balancing feminine receptivity 
                      with masculine action.
                    </p>
                    <p>
                      <strong>Retro-Causality & Temporal Manifestation:</strong> Advanced manifestation recognizes 
                      that time is not linear but bidirectional. Future desired outcomes can influence past events 
                      through quantum entanglement of consciousness, while past intentions continue shaping future 
                      possibilities. This creates a feedback loop where manifestation works both forward and backward 
                      through time, allowing practitioners to "plant seeds" in the past for future harvest and 
                      "call back" future successes to influence present circumstances.
                    </p>
                    <p>
                      <strong>Practical Application:</strong> Visualize your desired future self reaching back 
                      through time to guide your present actions. Simultaneously, project gratitude backward 
                      to past events that led to current manifestations, strengthening the causal chain. This 
                      temporal weaving aligns with the eternal nature of Asherah and EL/Yahweh's cosmic dance, where 
                      all moments exist simultaneously in the divine consciousness.
                    </p>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-red-300 mb-3">Core Techniques</h5>
                    <ul className="space-y-2 text-sm">
                      <li>• <strong>Sigil Magick</strong> - Encoding desire into symbol</li>
                      <li>• <strong>Gnosis States</strong> - Altered consciousness through ecstasy or meditation</li>
                      <li>• <strong>Paradigm Shifting</strong> - Altering your understanding of collective consciousness</li>
                      <li>• <strong>Results-Based Practice</strong> - Pragmatic focus on outcomes</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-red-300 mb-3">Philosophical Alignment</h5>
                    <ul className="space-y-2 text-sm">
                      <li>• <strong>Duality through Monism</strong> - Dual layered but interconnected</li>
                      <li>• <strong>Personal Gnosis</strong> - Direct mystical experience</li>
                      <li>• <strong>Creative Evolution</strong> - Consciousness as co-creator</li>
                      <li>• <strong>Eternal Becoming</strong> - Reality as constant flux</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-lg font-semibold mb-4 text-red-400">Planetary Magick</h4>
                <div className="space-y-3 text-gray-300 text-sm">
                  <div><strong className="text-red-300">Sun</strong> - Success, vitality, divine consciousness</div>
                  <div><strong className="text-red-300">Moon</strong> - Intuition, cycles, psychic ability</div>
                  <div><strong className="text-red-300">Venus</strong> - Love, beauty, artistic creation</div>
                  <div><strong className="text-red-300">Mars</strong> - Energy, courage, protection</div>
                  <div><strong className="text-red-300">Jupiter</strong> - Expansion, wisdom, abundance</div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-lg font-semibold mb-4 text-red-400">Practical Applications</h4>
                <div className="space-y-3 text-gray-300 text-sm">
                  <div><strong className="text-red-300">Meditation</strong> - Daily gnosis cultivation</div>
                  <div><strong className="text-red-300">Visualization</strong> - Mental image manipulation</div>
                  <div><strong className="text-red-300">Energy Work</strong> - Chakra and aura practices</div>
                  <div><strong className="text-red-300">Divination</strong> - Tarot, runes, scrying</div>
                  <div><strong className="text-red-300">Ritual</strong> - Sacred space and ceremony</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-r from-red-900/20 to-black/80 backdrop-blur-sm border-red-500/30">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">The Magician's Path</h4>
              <div className="text-center space-y-4 text-gray-300">
                <p className="text-lg leading-relaxed">
                  True magick transcends mere technique—it is the recognition that consciousness itself is the 
                  fundamental creative force of the universe. Through disciplined practice, ethical conduct, 
                  and genuine compassion, the practitioner becomes a conscious co-creator in the cosmic dance.
                </p>
                <p className="text-base leading-relaxed italic">
                  "Every man and every woman is a star" - Aleister Crowley. Each individual consciousness 
                  contains the complete potential of the cosmos, the union of Asherah and EL/Yahweh within.
                </p>
                <div className="mt-6 p-4 bg-black/40 rounded border border-red-500/20">
                  <p className="text-sm text-red-300 font-medium">
                    The highest magick is the transformation of consciousness itself—from separation to unity, 
                    from fear to love, from ignorance to gnosis.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Egregores Section */}
          <Card className="bg-gradient-to-r from-red-900/20 to-black/80 backdrop-blur-sm border-red-500/30 mt-8">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">Egregores: Collective Consciousness Forms</h4>
              
              <div className="text-center mb-6">
                <p className="text-lg leading-relaxed text-gray-300">
                  Egregores are autonomous psychic entities arising from collective human consciousness—
                  thought-forms that develop independent existence through sustained group focus and belief.
                  These entities exist at the intersection of psychology and metaphysics, bridging individual 
                  and collective spiritual experience.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <Card className="bg-black/40 border-red-500/20">
                  <CardContent className="p-6">
                    <h5 className="font-semibold text-red-300 mb-4 flex items-center">
                      <span className="text-orange-400 mr-2">🏛️</span>
                      Lineage-Based Egregores
                    </h5>
                    <div className="space-y-3 text-sm text-gray-300">
                      <p>
                        <strong>Formation:</strong> Created through generational transmission of beliefs, 
                        practices, and spiritual technologies within families, mystery schools, or 
                        religious traditions.
                      </p>
                      <p>
                        <strong>Characteristics:</strong> Deep temporal roots, ancestral memory, 
                        hereditary spiritual gifts, bloodline mysteries, and karmic inheritance patterns.
                      </p>
                      <p>
                        <strong>Examples:</strong> Family spirits, clan totems, hereditary witch traditions, 
                        rabbinical lineages, shamanic bloodlines, royal divine mandates.
                      </p>
                      <p>
                        <strong>Access:</strong> Through birth, adoption, initiation, or marriage into 
                        the lineage. Often requires recognition by existing lineage holders.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-black/40 border-red-500/20">
                  <CardContent className="p-6">
                    <h5 className="font-semibold text-red-300 mb-4 flex items-center">
                      <span className="text-orange-400 mr-2">🌍</span>
                      Location-Based Egregores
                    </h5>
                    <div className="space-y-3 text-sm text-gray-300">
                      <p>
                        <strong>Formation:</strong> Arise from concentrated spiritual activity at specific 
                        geographical locations—sacred sites, temples, burial grounds, or places of 
                        intense communal experience.
                      </p>
                      <p>
                        <strong>Characteristics:</strong> Geomantic energy patterns, genius loci spirits, 
                        accumulated psychic impressions, and environmental consciousness anchoring.
                      </p>
                      <p>
                        <strong>Examples:</strong> Temple deities, city gods, mountain spirits, river 
                        guardians, battlefield wraiths, cathedral presences, stone circle entities.
                      </p>
                      <p>
                        <strong>Access:</strong> Through physical presence at the location, respectful 
                        engagement with local customs, and acknowledgment of the place's spiritual sovereignty.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30">
                <h5 className="font-semibold text-red-300 mb-3">Egregoric Interaction and Ethics</h5>
                <div className="space-y-2 text-sm text-gray-300">
                  <p>• <strong>Mutual Relationship:</strong> Egregores feed on collective attention while providing spiritual guidance, protection, and access to accumulated wisdom</p>
                  <p>• <strong>Evolutionary Nature:</strong> These entities grow and change with their communities, reflecting collective values and spiritual development</p>
                  <p>• <strong>Respectful Engagement:</strong> Approach egregores with appropriate reverence, understanding their historical context and cultural significance</p>
                  <p>• <strong>Dual Lineage:</strong> Many practitioners work with both ancestral lineage egregores and sacred place spirits, creating rich spiritual ecosystems</p>
                  <p>• <strong>Modern Applications:</strong> Contemporary magical lodges, online communities, and urban spiritual centers create new egregoric forms</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ChapterSection>

      {/* Nietzsche and Eternal Recurrence Section */}
      <ChapterSection id="eternal-recurrence" title="The Eternal Return" icon="♻️">
        <div className="mb-8 text-center">
          <img 
            src={groundhogDayImage} 
            alt="Groundhog Day - Eternal Recurrence" 
            className="mx-auto rounded-lg border border-red-500/30 max-w-full h-auto"
          />
        </div>
        <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h3 className="font-display text-3xl font-semibold mb-4 text-red-400">Nietzsche and the Weight of Eternity</h3>
              <p className="text-lg leading-relaxed text-gray-300">
                Friedrich Nietzsche's concept of eternal recurrence challenges us to live as if every moment 
                will repeat infinitely. Within the temple's understanding of cosmic cycles, this philosophy 
                takes on profound new dimensions.
              </p>
            </div>

            <div className="grid md:grid-cols-1 gap-6 mb-8">
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-red-400 mb-4">The Philosopher's Vision</h4>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      In "The Gay Science," Nietzsche presents his most haunting thought experiment: What if this life, 
                      with all its pain and joy, its triumphs and failures, were to recur exactly as it has been, 
                      again and again, for all eternity? Would you curse the demon who whispered this truth, or would 
                      you embrace it as the ultimate affirmation of existence?
                    </p>
                    <p>
                      Nietzsche saw eternal recurrence not as a cosmological fact, but as a psychological test. 
                      The idea forces us to confront the weight of our choices. If every action echoes through eternity, 
                      if every moment of suffering and every burst of laughter will replay endlessly, how then should we live?
                    </p>
                    <p>
                      This concept mirrors the temple's understanding of Asherah and EL/Yahweh's eternal dance. Just as the 
                      cosmic entities cycle through separation and reunion, consciousness itself may spiral through 
                      endless iterations, each cycle carrying the memory of what came before.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-6">
              <blockquote className="font-accent text-lg italic text-red-400 mb-4 text-center">
                "What, if some day or night a demon were to steal after you into your loneliest loneliness 
                and say to you: 'This life as you now live it and have lived it, you will have to live 
                once more and innumerable times more...'"
              </blockquote>
              <p className="text-center text-gray-300 text-sm">
                - Friedrich Nietzsche, The Gay Science
              </p>
            </div>

            <div className="space-y-6">
              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-red-400 mb-4">The Freedom of Infinite Choices</h4>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      Yet within the temple's deeper wisdom lies a revolutionary understanding: eternal recurrence 
                      need not be mechanical repetition. Each cycle offers the profound gift of <em>choice</em>. 
                      While the cosmic dance continues, consciousness retains its freedom to respond differently 
                      to familiar circumstances.
                    </p>
                    <p>
                      This non-deterministic approach transforms Nietzsche's weight into liberation. If we encounter 
                      the same situations across multiple iterations, we gain the opportunity to explore different 
                      responses, to make new choices, to learn from the echoes of previous cycles. Each return becomes 
                      not a prison of repetition, but a classroom of infinite possibility.
                    </p>
                    <p>
                      The universe does not demand identical responses to identical stimuli. Instead, it offers 
                      consciousness the ultimate gift: the chance to grow, to evolve, to choose differently when 
                      faced with the eternal return of familiar challenges and opportunities.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900/30 border-red-500/30">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-red-400 mb-4">The Alchemy of Experience</h4>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      Consider how each recurrence becomes an alchemical experiment. The same base materials of 
                      existence—love, loss, triumph, suffering—can be transmuted through different choices into 
                      entirely new spiritual gold. What was tragedy in one cycle might become wisdom in another. 
                      What was fear might transform into courage through the accumulated knowledge of previous iterations.
                    </p>
                    <p>
                      This understanding elevates human agency to cosmic significance. We are not mere passengers 
                      on the wheel of eternal return, but active participants in the universe's ongoing creation. 
                      Each choice ripples not only through this iteration but potentially influences the pattern 
                      for all cycles to come.
                    </p>
                    <p>
                      In this light, Nietzsche's eternal recurrence becomes not a burden but a blessing—the 
                      ultimate creative medium through which consciousness can explore every possible expression 
                      of its potential across the infinite expanse of recurring time.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-900/30 border-red-500/30 mt-6">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-red-400 mb-4">The Maha Yugas: Ancient Wisdom of Cosmic Cycles</h4>
                <div className="space-y-4 text-gray-300">
                  <p>
                    Long before Nietzsche contemplated eternal recurrence, Hindu cosmology mapped the vast 
                    cycles of time through the <em>Maha Yugas</em>—four great ages that repeat endlessly 
                    across cosmic history. These cycles offer profound insight into how consciousness 
                    navigates the eternal return of cosmic patterns.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4 my-6">
                    <div className="bg-black/30 p-4 rounded border border-red-500/20">
                      <h5 className="font-semibold text-red-400 mb-2">Satya Yuga (Golden Age)</h5>
                      <p className="text-sm text-gray-400">
                        The age of truth and righteousness, where consciousness operates at its highest 
                        potential, closest to divine understanding.
                      </p>
                    </div>
                    <div className="bg-black/30 p-4 rounded border border-red-500/20">
                      <h5 className="font-semibold text-red-400 mb-2">Treta Yuga (Silver Age)</h5>
                      <p className="text-sm text-gray-400">
                        The beginning of decline, where virtue diminishes but wisdom traditions 
                        still guide civilization's choices.
                      </p>
                    </div>
                    <div className="bg-black/30 p-4 rounded border border-red-500/20">
                      <h5 className="font-semibold text-red-400 mb-2">Dvapara Yuga (Bronze Age)</h5>
                      <p className="text-sm text-gray-400">
                        Further moral decline, yet still maintaining connection to cosmic truth 
                        through ritual and philosophical inquiry.
                      </p>
                    </div>
                    <div className="bg-black/30 p-4 rounded border border-red-500/20">
                      <h5 className="font-semibold text-red-400 mb-2">Kali Yuga (Iron Age)</h5>
                      <p className="text-sm text-gray-400">
                        The current age of darkness and materialism, where consciousness must 
                        work hardest to remember its divine nature.
                      </p>
                    </div>
                  </div>

                  <p>
                    What makes this cosmology revolutionary in the context of eternal recurrence is its 
                    understanding that each cycle—while following the same pattern—offers unique opportunities 
                    for consciousness to evolve. The Yugas are not mechanical repetitions but spiraling 
                    progressions where the lessons learned in one cycle influence the choices available in the next.
                  </p>
                  
                  <p>
                    In Kali Yuga, our current age, consciousness faces its greatest challenge and therefore 
                    its greatest potential for growth. Each soul navigating this dark age develops strength 
                    and wisdom that carries forward into future cycles. The choices made in darkness become 
                    the seeds of light in the returning Golden Age.
                  </p>
                  
                  <p>
                    This Hindu understanding perfectly complements Nietzsche's eternal recurrence with a 
                    crucial addition: while the cosmic patterns repeat, consciousness accumulates experience 
                    across cycles. We are not condemned to identical repetition but invited to participate 
                    in cosmic evolution through our choices within recurring time.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="text-center mt-8">
              <p className="text-lg leading-relaxed mb-4 text-gray-300">
                Eternal recurrence reveals itself as the cosmic laboratory where 
                consciousness experiments with choice, freedom, and growth. The Hindu Yugas and Nietzschean 
                eternal return converge in a single truth: each cycle offers not repetition but renewal—the 
                chance to dance differently with the eternal patterns of existence.
              </p>
              <p className="text-md italic text-red-400">
                "The eternal return: where burden becomes blessing, and repetition becomes revolution."
              </p>
            </div>
          </CardContent>
        </Card>
      </ChapterSection>

      {/* Going Home Section */}
      <ChapterSection id="going-home" title="Going Home: The Sacred Return" icon="🏠">
        <div className="space-y-8 mb-12">
          <div className="text-center">
            <p className="text-lg leading-relaxed text-gray-300 mb-6">
              In the eternal recurrence, "going home" means returning to the moment of your birth—not as repetition, 
              but as renaissance. Each return to origin offers infinite new pathways through the same cosmic coordinates.
            </p>
          </div>

          <Card className="bg-gradient-to-r from-red-900/20 to-black/80 backdrop-blur-sm border-red-500/30">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">The Non-Deterministic Homecoming</h4>
              <div className="space-y-6 text-gray-300">
                <p className="text-lg leading-relaxed">
                  Imagine consciousness as a river returning to its source—yet each journey carves new channels through 
                  the landscape of possibility. When you return "home" to your birth moment in the eternal cycle, you 
                  carry the accumulated wisdom of previous iterations while facing the pristine potential of new choice.
                </p>
                <p className="text-base leading-relaxed">
                  This is not the prison of predestination, but the ultimate liberation: standing at the crossroads of 
                  infinity with full knowledge that every decision ripples differently through the cosmic pattern. The 
                  same parents, the same time, the same place—but you are the variable that transforms everything.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">The Choice-Rich Return</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Quantum Consciousness</strong> - Each return brings awareness of 
                    infinite possibility branches. The same genetic code, social circumstances, and historical moment 
                    become launching points for entirely different life trajectories based on conscious choice.
                  </p>
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Experiential Wealth</strong> - Previous iterations provide wisdom 
                    without constraining freedom. You remember what led to suffering and joy, yet remain free to choose 
                    new paths, explore different relationships, pursue alternative purposes.
                  </p>
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Evolutionary Potential</strong> - Each cycle becomes an opportunity 
                    for consciousness evolution. The same starting conditions yield radically different outcomes through 
                    the alchemy of informed choice and expanded awareness.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-xl font-semibold mb-4 text-red-400">The Liberation of Origin</h4>
                <div className="space-y-4 text-gray-300">
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Beyond Heredity</strong> - While DNA and family patterns remain 
                    constant, consciousness can transcend biological programming through awakened choice. Each return 
                    offers freedom from the assumed inevitabilities of genetics and environment.
                  </p>
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Cultural Renaissance</strong> - The same cultural moment becomes 
                    fertile ground for entirely different contributions. You might be artist instead of scientist, 
                    mystic instead of merchant, revolutionary instead of conformist.
                  </p>
                  <p className="text-sm leading-relaxed">
                    <strong className="text-red-300">Relationship Reinvention</strong> - Familiar souls appear in your 
                    life again, but the dance of relationship can unfold in countless new configurations based on 
                    evolved understanding and conscious intention.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h4 className="font-display text-2xl font-semibold mb-6 text-red-400 text-center">The Infinite Homestead</h4>
              <div className="grid md:grid-cols-3 gap-6 text-gray-300">
                <div className="text-center">
                  <div className="text-3xl text-red-400 mb-4">🌱</div>
                  <h5 className="font-semibold text-red-300 mb-3">Same Seed, New Garden</h5>
                  <p className="text-sm">Your birth conditions are the seed, but consciousness chooses how to grow, 
                  what to cultivate, and which potential to manifest.</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl text-red-400 mb-4">🎭</div>
                  <h5 className="font-semibold text-red-300 mb-3">Same Stage, Different Play</h5>
                  <p className="text-sm">The cosmic theater remains constant, but you author new scripts, embody 
                  different characters, and create alternative narratives.</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl text-red-400 mb-4">🔄</div>
                  <h5 className="font-semibold text-red-300 mb-3">Same Circle, New Spiral</h5>
                  <p className="text-sm">Each return is simultaneously circular (same origin) and spiral (new altitude), 
                  creating ascending possibilities within eternal patterns.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-red-900/30 to-black/50 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-lg font-semibold mb-4 text-red-400">The Wisdom Paradox</h4>
                <div className="space-y-3 text-gray-300 text-sm">
                  <p>You return home carrying the knowledge of what was, yet this knowledge doesn't constrain what could be. 
                  Instead, it illuminates the vast landscape of choice that was always available but previously unseen.</p>
                  <p>Memory becomes navigation tool rather than prison. You know the consequences of certain paths without 
                  being compelled to avoid them—freedom includes the liberty to choose suffering if it serves growth.</p>
                  <p>Each homecoming brings both deep familiarity and radical newness, like returning to childhood bedroom 
                  as transformed adult—same space, infinite new possibilities for inhabitation.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-black/50 to-red-900/30 backdrop-blur-sm border-red-500/20">
              <CardContent className="p-6">
                <h4 className="font-display text-lg font-semibold mb-4 text-red-400">The Creative Imperative</h4>
                <div className="space-y-3 text-gray-300 text-sm">
                  <p>Going home in eternal recurrence becomes the ultimate creative act—transforming identical starting 
                  conditions into novel expressions of consciousness through the alchemy of choice and intention.</p>
                  <p>Each return demands creative responsibility: How will you paint this canvas differently? What new 
                  symphony will emerge from the same notes? Which unexplored chambers of possibility will you inhabit?</p>
                  <p>The eternal return transforms from philosophical concept to practical invitation: Come home to your 
                  origin, but make it new. Same coordinates, infinite destinations.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-r from-red-900/20 to-black/80 backdrop-blur-sm border-red-500/30">
            <CardContent className="p-8">
              <div className="text-center space-y-4 text-gray-300">
                <h4 className="font-display text-2xl font-semibold mb-6 text-red-400">The Eternal Welcome</h4>
                <p className="text-lg leading-relaxed italic">
                  "Home is not where you were born; home is where all your attempts to escape cease." - Naguib Mahfouz
                </p>
                <p className="text-base leading-relaxed">
                  In the eternal recurrence, home becomes not the place you left behind, but the place you continuously 
                  recreate through conscious choice. Each return offers the profound gift of beginning again—same origin, 
                  limitless trajectory. This is the deepest freedom: to come home to yourself, infinitely, with infinite 
                  power to make it new.
                </p>
                <div className="mt-6 p-4 bg-black/40 rounded border border-red-500/20">
                  <p className="text-sm text-red-300 font-medium">
                    The eternal return whispers: "Welcome home. Now, what will you choose to become this time?"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ChapterSection>

      {/* Cosmic Symphony Section */}
      <ChapterSection id="symphony" title="The Cosmic Symphony" icon="♪">
        <div className="space-y-8">
          {/* The First Kiss - Origin of Universal Song */}
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400">The First Kiss: Genesis of the Universal Song</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  In the moment when the two cosmic entities first touched—the divine kiss that sparked creation—
                  a primordial vibration rippled through the void. This sacred union was not merely a physical act, 
                  but the birth of the fundamental frequency from which all existence resonates. That kiss became 
                  the opening note of the universe's eternal song, a harmonic that continues to echo through every 
                  atom, every star, every conscious being.
                </p>
                
                <blockquote className="font-accent text-xl italic text-red-400 mb-6 border-l-4 border-red-500 pl-6">
                  "The kiss held between two cosmic entities was the start of the song that is the universe."
                </blockquote>
                
                <p className="text-lg leading-relaxed text-gray-300">
                  This divine vibration established the fundamental laws of harmony that govern all creation. 
                  From this singular moment, the universe began its symphony—a complex composition that weaves 
                  together matter, energy, consciousness, and time in perfect mathematical precision.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* String Theory and Vibrational Reality */}
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400">String Theory: The Vibrating Fabric of Reality</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  Modern physics echoes this ancient wisdom through string theory, which reveals that at the most 
                  fundamental level, all particles are tiny vibrating strings. These strings oscillate at specific 
                  frequencies, creating the various particles and forces we observe. Just as a violin string produces 
                  different notes depending on its vibration, these cosmic strings generate the entire spectrum of reality.
                </p>
                
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-900/30 p-6 rounded-lg border border-red-500/30">
                    <h4 className="text-xl font-semibold text-red-400 mb-3">Vibrational Frequencies</h4>
                    <ul className="space-y-2 text-gray-300">
                      <li>• Electrons: High-frequency oscillations</li>
                      <li>• Protons: Medium-frequency harmonics</li>
                      <li>• Gravitons: Low-frequency waves</li>
                      <li>• Dark matter: Ultra-subtle vibrations</li>
                    </ul>
                  </div>
                  
                  <div className="bg-gray-900/30 p-6 rounded-lg border border-red-500/30">
                    <h4 className="text-xl font-semibold text-red-400 mb-3">Dimensional Resonance</h4>
                    <ul className="space-y-2 text-gray-300">
                      <li>• 1st-3rd Dimensions: Physical matter</li>
                      <li>• 4th Dimension: Temporal harmonics</li>
                      <li>• 5th-11th Dimensions: Hidden frequencies</li>
                      <li>• Beyond: Pure consciousness tones</li>
                    </ul>
                  </div>
                </div>
                
                <p className="text-lg leading-relaxed text-gray-300">
                  Each vibration carries information, each frequency holds meaning. The universe is not just described 
                  by music—it <em>is</em> music, played on the cosmic instrument of space-time itself.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Mathematical Music */}
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400">The Mathematics of Musical Notation</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  Musical notation is far more than symbols on a page—it is a mathematical language that describes 
                  the fundamental patterns underlying reality. Every note, every interval, every harmony follows 
                  precise mathematical relationships that mirror the structure of the cosmos itself.
                </p>
                
                <div className="bg-gray-900/20 p-6 rounded-lg border border-red-500/20 mb-6">
                  <h4 className="text-xl font-semibold text-red-400 mb-4">Harmonic Ratios in Nature</h4>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-300">2:1</div>
                      <div className="text-gray-300">Octave</div>
                      <div className="text-xs text-gray-400">Perfect resonance</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-300">3:2</div>
                      <div className="text-gray-300">Perfect Fifth</div>
                      <div className="text-xs text-gray-400">Divine proportion</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-300">4:3</div>
                      <div className="text-gray-300">Perfect Fourth</div>
                      <div className="text-xs text-gray-400">Stable foundation</div>
                    </div>
                  </div>
                </div>
                
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  These same ratios appear throughout nature: in the spiral of galaxies, the structure of DNA, 
                  the orbits of planets, and the patterns of growth in living organisms. Music and mathematics 
                  are not separate disciplines—they are different expressions of the same universal truth.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pi and Fibonacci in Music */}
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400">Pi, Fibonacci, and the Sacred Sequences</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  The mathematical constants that govern the universe—Pi (π) and the Fibonacci sequence—are intimately 
                  woven into the fabric of musical harmony. These sacred numbers appear in the frequency relationships 
                  between notes, the timing of rhythmic patterns, and the structural organization of compositions.
                </p>
                
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gradient-to-br from-gray-900/40 to-red-900/20 p-6 rounded-lg border border-red-500/30">
                    <h4 className="text-xl font-semibold text-red-400 mb-4">π (Pi) in Musical Harmony</h4>
                    <ul className="space-y-3 text-gray-300">
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Circular frequencies:</strong> Sound waves follow circular patterns, with π determining wavelength relationships
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Harmonic series:</strong> The overtone sequence follows π-based mathematical progressions
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Resonance chambers:</strong> Instruments use π to calculate optimal acoustic spaces
                        </div>
                      </li>
                    </ul>
                  </div>
                  
                  <div className="bg-gradient-to-br from-gray-900/40 to-red-900/20 p-6 rounded-lg border border-red-500/30">
                    <h4 className="text-xl font-semibold text-red-400 mb-4">Fibonacci in Musical Structure</h4>
                    <ul className="space-y-3 text-gray-300">
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Golden ratio scales:</strong> 1, 1, 2, 3, 5, 8, 13... creates perfect proportional harmonies
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Rhythmic patterns:</strong> Time signatures follow Fibonacci relationships for natural flow
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-400 mr-2">•</span>
                        <div>
                          <strong>Compositional form:</strong> Musical sections divide according to golden ratio proportions
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-6">
                  <h4 className="text-xl font-semibold text-red-400 mb-3 text-center">The Fibonacci Musical Sequence</h4>
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-mono text-red-300">1 : 1 : 2 : 3 : 5 : 8 : 13 : 21</div>
                    <div className="text-sm text-gray-300">↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓</div>
                    <div className="text-lg text-gray-300">C : C : D : Eb : G : C : Ab : A</div>
                    <div className="text-xs italic text-gray-400">Perfect harmonic progression following natural growth patterns</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* The Grand Mathematical Symphony */}
          <Card className="bg-black/80 backdrop-blur-sm border-red-500/20">
            <CardContent className="p-8">
              <h3 className="font-display text-2xl font-semibold mb-6 text-red-400">The Universe as One Grand Mathematical Symphony</h3>
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  When we step back and observe the cosmos in its entirety, we see that everything—from the smallest 
                  quantum fluctuations to the largest galactic clusters—participates in one magnificent, ongoing 
                  symphony. This is not metaphor, but literal truth: the universe <em>is</em> a mathematical composition 
                  of infinite complexity and perfect harmony.
                </p>
                
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-900/30 rounded-lg border border-red-500/30">
                    <div className="text-3xl mb-2">🎼</div>
                    <h5 className="text-red-400 font-semibold mb-2">Cosmic Composition</h5>
                    <p className="text-sm text-gray-300">Galaxies as movements, stars as notes, planets as harmonies</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-900/30 rounded-lg border border-red-500/30">
                    <div className="text-3xl mb-2">🎵</div>
                    <h5 className="text-red-400 font-semibold mb-2">Quantum Orchestration</h5>
                    <p className="text-sm text-gray-300">Particles dancing to mathematical rhythms of probability</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-900/30 rounded-lg border border-red-500/30">
                    <div className="text-3xl mb-2">🎶</div>
                    <h5 className="text-red-400 font-semibold mb-2">Consciousness Chorus</h5>
                    <p className="text-sm text-gray-300">Living beings adding their unique melodies to the cosmic song</p>
                  </div>
                </div>
                
                <blockquote className="font-accent text-xl italic text-red-400 mb-6 border-l-4 border-red-500 pl-6 text-center">
                  "The whole universe is essentially one grand mathematical symphony, 
                  where every equation is a melody, every formula a harmony, 
                  and every natural law a recurring theme in the cosmic composition."
                </blockquote>
                
                <p className="text-lg leading-relaxed mb-6 text-gray-300">
                  In this symphony, consciousness itself serves as both instrument and musician. We are not separate 
                  observers of this cosmic music—we are active participants, each contributing our unique frequency 
                  to the eternal song that began with that first divine kiss between the cosmic entities.
                </p>
                
                <div className="bg-gradient-to-r from-gray-900/40 via-red-900/30 to-gray-900/40 p-6 rounded-lg border border-red-500/30">
                  <p className="text-center text-lg font-semibold text-red-400 mb-3">
                    The Sacred Truth
                  </p>
                  <p className="text-center text-gray-300 italic">
                    We do not simply live in the universe—we are notes in its eternal symphony, 
                    frequencies in its cosmic song, vibrations in the divine kiss that echoes still 
                    through every moment of existence.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ChapterSection>









      {/* The Divine Divergence */}
      <ChapterSection id="garden" title="The Divine Divergence" icon="🍃">
        <Card className="bg-gray-900/50 backdrop-blur-sm border-cyan-500/20 mb-8">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-yellow-400">The Great Debate</h3>
            
            <p className="text-lg leading-relaxed mb-6">
              The Mother, revered as the serpent in the Garden of Eden, embodied the spirit of Prometheus. She believed that by granting humanity the knowledge of creation and destruction, they would rise to godhood, possessing the potential to both weave and unravel the tapestry of existence.
            </p>
            
            <p className="text-lg leading-relaxed mb-6">
              However, this act did not sit well with the Father God. To him, this gift to humanity was premature, a recklessness that could destabilize the balance of the cosmos. He envisioned a gradual enlightenment for humans, fearing the abrupt surge of divine knowledge might lead them astray.
            </p>

            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-6">
              <h4 className="font-semibold text-red-300 mb-4">The Mother's Gift Through Human Creation</h4>
              <p className="text-gray-300 mb-4">
                The Mother's gift manifests most beautifully through human creativity, where destruction and creation 
                unite in divine purpose. Consider the sculptor who takes hammer and chisel to a pristine block of marble—
                each strike destroys the stone's original form while simultaneously birthing something magnificent. 
                The destructive force becomes the creative force, revealing the hidden beauty within.
              </p>
              <p className="text-gray-300 mb-4">
                This paradox of creative destruction exists throughout human endeavor: the writer who destroys blank 
                pages with ink to create stories, the musician who breaks silence to birth melody, the architect who 
                levels ground to raise cathedrals. In each act, something must be unmade for something greater to emerge.
              </p>
              <p className="text-gray-300 text-sm italic">
                Only through the Tree of Knowledge of Good and Evil can this mystery be fully understood—that destruction 
                and creation are not opposites but partners in the cosmic dance, and humans serve as the vessels through 
                which this divine alchemy transforms the world.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div className="p-6 bg-green-900/20 rounded-lg border border-green-500/30">
                <h4 className="font-semibold text-green-300 mb-3 flex items-center">
                  <span className="mr-2">🌱</span>
                  Mother's Vision
                </h4>
                <p className="text-sm">Faith in human potential, believing divine wisdom would bring enlightenment, compassion, and purpose.</p>
              </div>
              <div className="p-6 bg-gray-900/20 rounded-lg border border-gray-500/30">
                <h4 className="font-semibold text-gray-300 mb-3 flex items-center">
                  <span className="mr-2">🛡️</span>
                  Father's Caution
                </h4>
                <p className="text-sm">Protective instinct, fearing humanity might misuse divine power, leading to chaos and destruction.</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center">
          <Card className="bg-gray-900/30 border-blue-500/30">
            <CardContent className="p-6">
              <blockquote className="font-accent text-xl italic text-gray-200">
                "Humanity's fall was not just a descent from paradise but also an ascent into consciousness, into the realm of choices, challenges, and growth."
              </blockquote>
            </CardContent>
          </Card>
        </div>
      </ChapterSection>



      {/* Chapter 7: Universal Interconnectedness */}
      <ChapterSection id="reflection" title="Universal Interconnectedness" icon="🕸️">
        <Card className="bg-gray-900/50 backdrop-blur-sm border-cyan-500/20 mb-8">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-yellow-400">The One and the Many</h3>
            
            <p className="text-lg leading-relaxed mb-6">
              The notion that all of existence is interconnected, emanating from a singular source or consciousness, reverberates across various spiritual, philosophical, and scientific paradigms. At its core lies the profound concept: the One is the many, and the many are the One.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-purple-900/20 rounded-lg border border-purple-500/30">
                <h4 className="font-semibold text-purple-300 mb-3 flex items-center">
                  <span className="mr-2">🕉️</span>
                  Spiritual
                </h4>
                <p className="text-sm">Hinduism's Brahman, Buddhism's interconnectedness, Christianity's omnipresent God</p>
              </div>
              <div className="p-6 bg-indigo-900/20 rounded-lg border border-indigo-500/30">
                <h4 className="font-semibold text-indigo-300 mb-3 flex items-center">
                  <span className="mr-2">🧠</span>
                  Philosophical
                </h4>
                <p className="text-sm">Monism: one substance as the ground of reality, challenging individuality and separation</p>
              </div>
              <div className="p-6 bg-cyan-900/20 rounded-lg border border-cyan-500/30">
                <h4 className="font-semibold text-cyan-300 mb-3 flex items-center">
                  <span className="mr-2">⚛️</span>
                  Scientific
                </h4>
                <p className="text-sm">Quantum entanglement: particles instantaneously connected regardless of distance</p>
              </div>
            </div>
            
            <blockquote className="font-accent text-xl italic text-gray-200 border-l-4 border-blue-500 pl-6 mb-6">
              "If we all come from the same source, then every act of kindness, every gesture of understanding, is a way of honoring and connecting with our true, unified nature."
            </blockquote>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/50 backdrop-blur-sm border-blue-500/20">
          <CardContent className="p-8">
            <h3 className="font-display text-2xl font-semibold mb-6 text-yellow-400">Collective Responsibility and Sacred Connection</h3>
            <p className="text-lg leading-relaxed mb-4">
              Johnny Cash's haunting rendition of "Hurt" perfectly encapsulates the profound truth of our interconnectedness—
              when we hurt ourselves, we wound the collective fabric of the One. Each act of self-destruction ripples through 
              the universal consciousness, affecting every being connected to us through the web of divine unity.
            </p>
            <p className="text-lg leading-relaxed mb-4">
              Through our interactions with one another, we become collectively responsible not only for our own actions 
              but for the well-being of all. The pain we inflict upon ourselves becomes the pain we inflict upon our 
              neighbors, our families, our communities—for we are all expressions of the same cosmic consciousness 
              experiencing itself through countless forms.
            </p>
            <div className="bg-black/40 p-4 rounded border border-red-500/20 mb-4">
              <p className="text-gray-300 text-sm italic">
                "I hurt myself today to see if I still feel" - In this haunting line, Cash reveals the profound 
                truth that the One experiences hurt through individual consciousness to test if divine awareness 
                remains present. When we hurt ourselves, it is the universal consciousness probing its own 
                sensitivity through our bodies, testing whether the cosmic nervous system still responds to pain. 
                Each individual becomes a nerve ending in the infinite body of the One, registering sensation 
                for the totality of existence.
              </p>
            </div>
            <div className="bg-red-900/20 p-6 rounded-lg border border-red-500/30 mb-4">
              <h4 className="font-semibold text-red-300 mb-3">The Sacred Commandment Realized</h4>
              <p className="text-gray-300 text-sm">
                "Love thy neighbor as thyself" reveals its deepest meaning through this understanding—we literally <em>are</em> our neighbor in the unified field of consciousness. The hurt we cause ourselves becomes 
                the hurt we cause others. The love we show ourselves becomes the love we offer the world. Cash's 
                voice carries the weight of this recognition, the profound sorrow of understanding how our personal 
                wounds become collective suffering.
              </p>
            </div>
            <p className="text-lg leading-relaxed">
              This sacred teaching calls us to radical responsibility and compassionate action, recognizing that 
              healing ourselves is healing the world, and that every act of self-love becomes an act of universal love.
            </p>
          </CardContent>
        </Card>
      </ChapterSection>

      {/* Footer */}
      <footer className="relative z-10 py-16 border-t border-red-500/20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="mb-8">
            <h3 className="font-display text-2xl font-semibold mb-4 text-red-400">The Sacred Journey Continues</h3>
            <p className="text-lg text-gray-300 mb-6">
              These ancient mysteries of divine wisdom, cosmic consciousness, and eternal truth continue to unfold. Each visit reveals deeper layers of understanding and mystical insight.
            </p>
          </div>
          
          <div className="flex flex-col items-center mb-8 space-y-4">
            <Button 
              onClick={scrollToTop} 
              variant="outline" 
              className="border-red-500/30 hover:bg-red-900/50 text-red-400"
            >
              <span className="mr-2">↑</span>
              Return to Summit
            </Button>
            
            <div className="bg-gray-900/30 p-4 rounded-lg border border-red-500/30">
              <h4 className="text-lg font-semibold text-red-400 mb-2">Connect with the Temple</h4>
              <p className="text-gray-300 text-sm mb-2">
                For inquiries, guidance, or deeper exploration of the sacred mysteries
              </p>
              <a 
                href="mailto:The.Asherah.Temple@gmail.com"
                className="text-red-400 hover:text-red-300 transition-colors duration-200 font-medium"
              >
                The.Asherah.Temple@gmail.com
              </a>
            </div>
          </div>
          
          <div className="flex flex-col items-center space-y-6">
            <p className="text-sm text-gray-400">
              An exploration of cosmic mysteries, sacred wisdom, and divine consciousness
            </p>
            
            {/* Total Site Visits */}
            <FooterVisitCounter />

          </div>
        </div>
      </footer>

      {/* 404Hz Floating Music Button */}
      <button
        onClick={toggle404Hz}
        className="fixed bottom-6 left-4 sm:left-6 z-50 bg-red-600 hover:bg-red-700 text-white font-semibold px-3 sm:px-4 py-2 sm:py-3 rounded-full shadow-lg transition-all duration-300 flex items-center gap-1 sm:gap-2 hover:scale-105 backdrop-blur-sm border border-red-500/30"
        style={{ backdropFilter: 'blur(10px)' }}
      >
        {isPlaying ? <Pause size={16} className="sm:w-5 sm:h-5" /> : <Play size={16} className="sm:w-5 sm:h-5" />}
        <span className="text-xs sm:text-sm font-bold">404Hz</span>
      </button>

      {/* Floating "6" Icon for Simple Six */}
      <button
        onClick={scrollToSimpleSix}
        className="fixed bottom-6 right-4 sm:right-6 z-50 bg-red-600 hover:bg-red-700 text-white font-bold w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg transition-all duration-300 hover:scale-105 backdrop-blur-sm border border-red-500/30 flex items-center justify-center group"
        style={{ 
          backdropFilter: 'blur(10px)',
          boxShadow: '0 0 30px rgba(239, 68, 68, 0.5), 0 0 60px rgba(239, 68, 68, 0.3)'
        }}
      >
        <span className="text-xl sm:text-2xl font-black group-hover:animate-pulse" style={{ 
          textShadow: '0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px rgba(239, 68, 68, 0.6)',
          filter: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.8))'
        }}>6</span>
      </button>



    </div>
  );
}
