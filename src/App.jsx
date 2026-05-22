import React, { useState, useEffect, useRef } from 'react';

const TOTAL_BALLS = 75;

export default function App() {
  const [calledNumbers, setCalledNumbers] = useState([]);
  const [currentBall, setCurrentBall] = useState({ letter: '', number: '?' });
  const [isShaking, setIsShaking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  
  // Pattern 5x5 grid state (true/false)
  const [pattern, setPattern] = useState(
    Array(5).fill(null).map(() => Array(5).fill(false))
  );

  // Audio References
  const bgmRef = useRef(null);
  const loopRef = useRef(null);
  const endRef = useRef(null);

  // Start background music on first interaction
  useEffect(() => {
    const handleFirstClick = () => {
      if (bgmRef.current) {
        bgmRef.current.volume = 0.2;
        bgmRef.current.loop = true;
        bgmRef.current.play().catch((err) => console.log('BGM play blocked:', err));
      }
      window.removeEventListener('click', handleFirstClick);
    };
    window.addEventListener('click', handleFirstClick);
    return () => window.removeEventListener('click', handleFirstClick);
  }, []);

  // Mouse Trail Effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      const circle = document.createElement('div');
      circle.className = 'mouse-circle';
      circle.style.left = `${e.clientX}px`;
      circle.style.top = `${e.clientY}px`;
      document.body.appendChild(circle);
      setTimeout(() => circle.remove(), 500);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Track Fullscreen state changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Reset page scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // PWA Install Prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleDownloadApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  const getLetterForNumber = (num) => {
    if (num < 1 || num > TOTAL_BALLS) return '';
    return ['B', 'I', 'N', 'G', 'O'][Math.floor((num - 1) / 15)];
  };

  const getBall = () => {
    if (isShaking) return;
    if (calledNumbers.length >= TOTAL_BALLS) {
      alert("All numbers have been called!");
      return;
    }

    // Determine the next called number
    let nextNumber;
    do {
      nextNumber = Math.floor(Math.random() * TOTAL_BALLS) + 1;
    } while (calledNumbers.includes(nextNumber));

    // Play rolling loop sound
    if (loopRef.current) {
      loopRef.current.volume = 0.3;
      loopRef.current.loop = true;
      loopRef.current.currentTime = 0;
      loopRef.current.play().catch(() => {});
    }

    setIsShaking(true);

    // Spin animation logic (exponential slowdown)
    let totalDuration = calledNumbers.length * 50 + 2000;
    let startTime = Date.now();
    let intervalTime = 15;
    let tempNumber;

    const spin = () => {
      let elapsedTime = Date.now() - startTime;

      if (elapsedTime >= totalDuration || calledNumbers.length === TOTAL_BALLS) {
        // Finished rolling
        const finalLetter = getLetterForNumber(nextNumber);
        setCurrentBall({ letter: finalLetter, number: nextNumber });
        setCalledNumbers((prev) => [...prev, nextNumber]);
        setIsShaking(false);

        // Pause loop, play end chime
        if (loopRef.current) {
          loopRef.current.pause();
        }
        if (endRef.current) {
          endRef.current.volume = 1.0;
          endRef.current.currentTime = 0;
          endRef.current.play().catch(() => {});
        }
        return;
      }

      // Loop through temporary numbers
      do {
        tempNumber = Math.floor(Math.random() * TOTAL_BALLS) + 1;
      } while (calledNumbers.includes(tempNumber) || tempNumber === nextNumber);

      setCurrentBall({
        letter: getLetterForNumber(tempNumber),
        number: tempNumber,
      });

      // Exponential slowdown
      intervalTime = Math.min(intervalTime * 1.2, 2500);
      setTimeout(spin, intervalTime);
    };

    spin();
  };

  const restartGame = () => {
    if (window.confirm("Are you sure you want to restart the game?")) {
      setCalledNumbers([]);
      setCurrentBall({ letter: '', number: '?' });
      if (loopRef.current) loopRef.current.pause();
      if (bgmRef.current) {
        bgmRef.current.currentTime = 0;
        bgmRef.current.play().catch(() => {});
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable fullscreen: " + err.message);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const togglePatternCell = (row, col) => {
    setPattern((prev) =>
      prev.map((r, rIdx) =>
        r.map((val, cIdx) => (rIdx === row && cIdx === col ? !val : val))
      )
    );
  };

  return (
    <div>
      {/* Audio Tags */}
      <audio ref={bgmRef} src="/bgm.mp3" loop />
      <audio ref={loopRef} src="/loop.mp3" loop />
      <audio ref={endRef} src="/end-sfx.mp3" />

      {/* Floating Animated Circles Background */}
      <div className="area position-fixed" style={{ top: 0, zIndex: -1 }}>
        <ul className="circles">
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
        </ul>
      </div>

      <div className="context" style={{ top: 0 }}>
        
        {/* Drawer Style Control Container */}
        <div 
          className="fixed-bottom d-flex align-items-center mb-4" 
          style={{ 
            zIndex: 10,
            left: 0,
            paddingLeft: '1.5rem',
          }}
        >
          {/* Main Control Group with Width Collapse & Scale-Fade transitions */}
          <div 
            className="d-flex gap-3"
            style={{
              transition: 'all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)',
              maxWidth: showControls ? '500px' : '0px',
              opacity: showControls ? 1 : 0,
              transform: showControls ? 'scale(1) translateX(0)' : 'scale(0.7) translateX(-40px)',
              pointerEvents: showControls ? 'auto' : 'none',
              marginRight: showControls ? '1rem' : '0px',
              overflow: 'hidden',
            }}
          >
            {/* View Pattern Button */}
            <button
              type="button"
              className="shadow-lg fw-bold"
              data-bs-toggle="modal"
              data-bs-target="#pattern-modal"
              style={{
                width: '64px',
                height: '64px',
                backgroundColor: '#2f7e40',
                color: 'white',
                border: 'solid white 2px',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              title="View Pattern Grid"
            >
              <i className="bi bi-grid-3x3-gap-fill fs-3"></i>
            </button>

            {/* Fullscreen Button */}
            <button
              type="button"
              className="shadow-lg fw-bold"
              onClick={toggleFullscreen}
              style={{
                width: '64px',
                height: '64px',
                backgroundColor: '#0d6efd',
                color: 'white',
                border: 'solid white 2px',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              <i className={`bi ${isFullscreen ? 'bi-fullscreen-exit' : 'bi-fullscreen'} fs-3`}></i>
            </button>

            {/* Download/Install Button */}
            {deferredPrompt && (
              <button
                type="button"
                className="shadow-lg fw-bold"
                onClick={handleDownloadApp}
                style={{
                  width: '64px',
                  height: '64px',
                  backgroundColor: '#ffc107',
                  color: '#000',
                  border: 'solid white 2px',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                title="Download App"
              >
                <i className="bi bi-download fs-3"></i>
              </button>
            )}

            {/* Restart Button */}
            <button
              type="button"
              className="shadow-lg fw-bold"
              onClick={restartGame}
              style={{
                width: '64px',
                height: '64px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'solid white 2px',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              title="Restart Game"
            >
              <i className="bi bi-arrow-counterclockwise fs-3"></i>
            </button>
          </div>

          {/* Drawer Handle Toggle Visibility Button */}
          <button
            type="button"
            className="shadow-lg fw-bold"
            onClick={() => setShowControls(prev => !prev)}
            style={{
              width: '48px',
              height: '48px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'solid white 2px',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            }}
            title={showControls ? "Hide Controls" : "Show Controls"}
          >
            <i className={`bi ${showControls ? 'bi-chevron-left' : 'bi-chevron-right'} fs-5`}></i>
          </button>
        </div>

        {/* Compact Themed Modal for Pattern Selection */}
        <div className="modal fade" id="pattern-modal" tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '440px', width: '90%' }}>
            <div className="modal-content text-white" style={{
              background: 'radial-gradient(circle at center, #042410 0%, #021408 100%)',
              border: '2px solid rgba(74, 222, 128, 0.35)',
              borderRadius: '20px',
              boxShadow: '0 15px 45px rgba(0, 0, 0, 0.7), 0 0 30px rgba(34, 197, 94, 0.25)',
            }}>
              <div className="modal-header border-bottom border-success border-opacity-25 py-3">
                <h5 className="modal-title fs-3 fw-bold text-yellow-300" style={{ textShadow: '0 0 8px rgba(253, 224, 71, 0.3)' }} id="exampleModalLabel">Pattern</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  data-bs-dismiss="modal" 
                  aria-label="Close"
                  style={{ fontSize: '0.9rem' }}
                ></button>
              </div>
              <div className="modal-body p-4 d-flex justify-content-center align-items-center">
                
                {/* Columnar Flex Container: Headers first, then perfect 5x5 rows */}
                <div 
                  className="d-flex flex-column gap-2 justify-content-center w-100" 
                  style={{
                    maxWidth: '360px',
                    margin: '0 auto',
                  }}
                >
                  {/* B I N G O Headers Row */}
                  <div className="d-flex gap-2 justify-content-center w-100 mb-1">
                    {['B', 'I', 'N', 'G', 'O'].map((char) => (
                      <div
                        key={char}
                        className="text-warning fw-black fs-3 d-flex justify-content-center align-items-center"
                        style={{
                          width: '18%',
                          aspectRatio: '1 / 1',
                          textShadow: '0 0 10px rgba(253, 224, 71, 0.35)',
                        }}
                      >
                        {char}
                      </div>
                    ))}
                  </div>

                  {/* 5x5 Pattern Grid Rows */}
                  {pattern.map((row, rIdx) => (
                    <div key={rIdx} className="d-flex gap-2 justify-content-center w-100">
                      {row.map((cellActive, cIdx) => (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          className={`text-white text-center d-flex justify-content-center align-items-center rounded-3 cursor-pointer transition-all duration-200 ${
                            cellActive 
                              ? 'bg-success shadow-lg scale-102 border border-light border-opacity-20' 
                              : 'bg-secondary opacity-60 hover:opacity-100 hover:scale-102'
                          }`}
                          style={{
                            width: '18%',
                            aspectRatio: '1 / 1',
                            boxShadow: cellActive ? '0 0 15px rgba(22, 163, 74, 0.5)' : 'none',
                          }}
                          onClick={() => togglePatternCell(rIdx, cIdx)}
                        />
                      ))}
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* Snap Scrolling Sections */}
        <div className="snap-y snap-mandatory h-screen overflow-y-scroll scroll-container">
          
          {/* Section 1: Centered Circle */}
          <section id="ball" className="snap-center flex justify-center items-center h-screen w-full">
            <div
              id="primary-ball"
              className={`flex justify-center items-center text-center text-gray-100 rounded-full shadow-lg ${isShaking ? 'shake' : ''}`}
              style={{
                height: '700px',
                width: '700px',
                background: 'radial-gradient(circle, #028a4e 40%, #026a3a 100%)',
                boxShadow: '0 0 80px rgba(16, 185, 129, 0.8), inset 0 0 30px rgba(0, 0, 0, 0.4)',
                position: 'relative',
              }}
            >
              <div
                className="rounded-full flex justify-center items-center"
                style={{
                  height: '550px',
                  width: '550px',
                  background: 'white',
                  boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.15)',
                }}
              >
                <div
                  className="rounded-full flex justify-center items-center"
                  style={{
                    height: '530px',
                    width: '530px',
                    background: 'radial-gradient(circle, #028a4e 50%, #026a3a 100%)',
                    boxShadow: 'inset 0 0 15px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <div
                    className="rounded-full flex justify-center items-center inner-circle relative"
                    id="inner-circle"
                    onClick={getBall}
                    style={{
                      height: '500px',
                      width: '500px',
                      background: 'white',
                      boxShadow: 'inset 0 0 15px rgba(0, 0, 0, 0.2)',
                      position: 'relative',
                      cursor: 'pointer',
                    }}
                  >
                    {/* Letter at the Top */}
                    {currentBall.letter && (
                      <span
                        className="absolute"
                        style={{
                          top: '1.25rem',
                          fontSize: '4rem',
                          fontWeight: 'bold',
                          color: '#024a33',
                        }}
                      >
                        {currentBall.letter}
                      </span>
                    )}

                    {/* Number at the Center */}
                    <span
                      style={{
                        fontSize: '15rem',
                        fontWeight: 'bold',
                        color: '#024a33',
                        transform: currentBall.letter ? 'translateY(1.5rem)' : 'none',
                      }}
                    >
                      {currentBall.number}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Game Grid */}
          <section id="game" className="snap-center p-5 flex justify-center items-center h-screen w-full px-8 lg:px-16 py-8">
            <div className="flex flex-row w-full h-[85vh]">
              
              {/* Left Column: B-I-N-G-O letters */}
              <div className="flex flex-col w-32 md:w-48 py-4 ps-4 pe-2 gap-2 bg-green-900 rounded-l-2xl shadow-lg">
                {['B', 'I', 'N', 'G', 'O'].map((letter) => (
                  <div 
                    key={letter} 
                    className="text-white text-center flex-1 flex justify-center items-center font-bold"
                  >
                    <div className="text-6xl md:text-7xl drop-shadow-lg">{letter}</div>
                  </div>
                ))}
              </div>

              {/* Right Column: Game Grid numbers */}
              <div 
                className="rounded-r-2xl grid grid-cols-[repeat(15,_minmax(0,_1fr))] grid-rows-5 gap-1 md:gap-2 w-full ps-2 pe-4 md:pe-8 py-4 bg-green-950 shadow-lg p-2" 
                id="grid"
              >
                {Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1).map((num) => {
                  const isCalled = calledNumbers.includes(num);
                  return (
                    <div
                      key={num}
                      className={`number-container w-full h-full ${isCalled ? 'called' : ''}`}
                      id={`ball-${num}`}
                      style={{
                        opacity: 1,
                        transform: 'scale(1)',
                      }}
                    >
                      <span className="text-3xl lg:text-5xl xl:text-6xl font-bold text">{num}</span>
                    </div>
                  );
                })}
              </div>

            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
