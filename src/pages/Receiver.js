import React, { useState, useEffect, useRef } from 'react';
import { database } from '../firebase';
import { ref, onValue } from 'firebase/database';
import '../FuturisticStyles.css';

const Receiver = () => {
  const [currentMessage, setCurrentMessage] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [isConnected, setIsConnected] = useState(true);
  const [showNav, setShowNav] = useState(true);
  const [canvasInitialized, setCanvasInitialized] = useState(false);
  const [textLength, setTextLength] = useState('normal'); // 'normal', 'medium', or 'long'
  const inactivityTimeout = useRef(null);
  const lastActivityTime = useRef(Date.now());
  const canvasRef = useRef(null);
  const messageRef = useRef(null);
  const containerRef = useRef(null);
  const animationRef = useRef(null);

  // Determine text length classification
  const classifyTextLength = (text) => {
    if (!text) return 'normal';
    if (text.length < 30) return 'normal';
    if (text.length < 100) return 'medium';
    return 'long';
  };

  // Initialize binary rain effect
  useEffect(() => {
    if (!canvasRef.current || canvasInitialized) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Resize canvas to fill window
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // Binary rain variables
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = [];
    
    // Initialize the drops
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * -100); // Start position randomized above the screen
    }
    
    const draw = () => {
      // Semi-transparent black background to create fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Set text style
      ctx.fillStyle = 'rgba(0, 255, 170, 0.3)'; // Greenish glow
      ctx.font = `${fontSize}px monospace`;
      
      // Draw characters
      for (let i = 0; i < drops.length; i++) {
        // Choose a random binary character
        const text = Math.random() > 0.5 ? '1' : '0';
        
        // Draw the character
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        
        // Move the drop down
        drops[i]++;
        
        // Reset drop position when it reaches the bottom
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
      }
      
      // Continue animation loop
      animationRef.current = requestAnimationFrame(draw);
    };
    
    // Start animation
    animationRef.current = requestAnimationFrame(draw);
    setCanvasInitialized(true);
    
    // Clean up
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [canvasRef, canvasInitialized]);

  // Resize text to fit container
  useEffect(() => {
    if (!messageRef.current || !containerRef.current || !currentMessage) return;
    
    // Classify text length
    const classification = classifyTextLength(currentMessage);
    setTextLength(classification);
    
  }, [currentMessage]);

  // Handle kiosk mode (hide navigation after inactivity)
  useEffect(() => {
    const checkInactivity = () => {
      const now = Date.now();
      if (now - lastActivityTime.current > 3000) { // 3 seconds of inactivity
        setShowNav(false);
      }
    };

    // Start checking inactivity
    inactivityTimeout.current = setInterval(checkInactivity, 1000);

    // Handle mouse movement
    const handleActivity = () => {
      lastActivityTime.current = Date.now();
      setShowNav(true);
    };

    // Add event listeners
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    // Request fullscreen when component mounts
    const requestFullscreen = () => {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen()
          .catch(err => console.error('Error attempting to enable fullscreen:', err));
      }
    };

    return () => {
      // Clean up interval and event listeners
      clearInterval(inactivityTimeout.current);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);

      // Exit fullscreen when component unmounts
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen()
          .catch(err => console.error('Error attempting to exit fullscreen:', err));
      }

      // Stop animation
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Listen for message updates from Firebase
  useEffect(() => {
    const currentMessageRef = ref(database, 'currentMessage');
    
    // Create a listener for the current message
    const unsubscribe = onValue(currentMessageRef, (snapshot) => {
      try {
        const data = snapshot.val();
        if (data) {
          // If there's a message, update the state
          setCurrentMessage(data.text);
          setTimestamp(data.displayTimestamp || new Date().toLocaleString());
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Error getting current message:', error);
        setIsConnected(false);
      }
    }, (error) => {
      console.error('Database connection error:', error);
      setIsConnected(false);
    });

    // Set up connection status monitoring
    const connectedRef = ref(database, '.info/connected');
    const connectionListener = onValue(connectedRef, (snapshot) => {
      const connected = snapshot.val();
      setIsConnected(connected);
    });

    // Clean up the listeners when the component unmounts
    return () => {
      unsubscribe();
      connectionListener();
    };
  }, []);

  // Request fullscreen when user clicks on the receiver container
  const handleContainerClick = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen()
        .catch(err => console.error('Error attempting to enable fullscreen:', err));
    }
  };

  return (
    <div className="futuristic-container" onClick={handleContainerClick}>
      {/* Binary rain canvas background */}
      <canvas ref={canvasRef} className="binary-rain"></canvas>
      
      {/* Holographic UI */}
      <div className="holographic-ui">
        {/* HUD elements */}
        <div className="hud-element top-left">
          <div className="scanner-status">
            <div className="scanner-pulse"></div>
            <span>SCANNER ACTIVE</span>
          </div>
        </div>
        
        <div className="hud-element top-right">
          <div className="timestamp">
            <span className="label">TIMESTAMP</span>
            <span className="value">{timestamp || 'AWAITING DATA'}</span>
          </div>
        </div>
        
        <div className="hud-element bottom-left">
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            <div className="status-indicator"></div>
            <span>{isConnected ? 'CONNECTED' : 'DISCONNECTED'}</span>
          </div>
        </div>
        
        <div className="hud-element bottom-right">
          <div className="system-info">
            <span>LASER-SCANNER-SYSTEM</span>
            <span className="blinking-cursor">_</span>
          </div>
        </div>
        
        {/* Main message display - dynamically sized based on content */}
        <div 
          className={`message-display ${textLength}-text`} 
          ref={containerRef}
        >
          <div className={`message-container ${textLength}-container`}>
            {currentMessage ? (
              <div 
                ref={messageRef} 
                className={`message-text glow-text ${textLength}-size`}
              >
                {currentMessage}
              </div>
            ) : (
              <div className="awaiting-message">
                <div className="scanning-line"></div>
                <span>AWAITING TRANSMISSION</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Circular elements for decoration */}
        <div className="decorative-circles">
          <div className="circle c1"></div>
          <div className="circle c2"></div>
          <div className="circle c3"></div>
        </div>
      </div>
    </div>
  );
};

export default Receiver;
