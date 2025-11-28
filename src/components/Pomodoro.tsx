import { useState, useEffect, useRef } from 'react';

const STUDY_DURATION = 25 * 60; // 25 minutes in seconds
const REST_DURATION = 5 * 60;   // 5 minutes in seconds

function Pomodoro() {
  const [timeLeft, setTimeLeft] = useState(STUDY_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isStudyTime, setIsStudyTime] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  //timerRef can be number or null
  const timerRef = useRef<number | null>(null);

  const notify = (message: string) => {
    if (Notification.permission === 'granted') {
      new Notification(message);
    }
  };

  const handleEnd = () => {
    if (isStudyTime) {
      notify('Study time finished! Take a 5-minute break.');
      setTimeLeft(REST_DURATION);
      setIsStudyTime(false);
      setIsRunning(false);
    } else {
      notify('Break time finished! You completed one Pomodoro.');
      setIsFinished(true);
      setIsRunning(false);
    }
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Clear timer safely
            if (timerRef.current !== null) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            handleEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      // Pause or stopped: clear interval
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    // Cleanup on unmount or effect rerun
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning]);

  useEffect(() => {
    if (Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  const handleStart = () => {
    setIsStarted(true);
    setIsRunning(true);
    setTimeLeft(STUDY_DURATION);
    setIsStudyTime(true);
    setIsFinished(false);
  };

  const handleReset = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsStarted(false);
    setIsRunning(false);
    setIsStudyTime(true);
    setTimeLeft(STUDY_DURATION);
    setIsFinished(false);
  };

  const togglePause = () => {
    setIsRunning((prev) => !prev);
  };

  const formatTime = (seconds: number) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial' }}>
      {!isStarted ? (
        <>
          <h2>Pomodoro Timer</h2>
          <button onClick={handleStart} style={{ padding: '10px 20px', fontSize: '16px' }}>
            Start
          </button>
        </>
      ) : isFinished ? (
        <>
          <h1>🎉 Finished!</h1>
          <button onClick={handleReset} style={{ padding: '10px 20px', fontSize: '16px' }}>
            Reset
          </button>
        </>
      ) : (
        <>
          <h1>{isStudyTime ? 'Study Time' : 'Break Time'}</h1>
          <h2 style={{ fontSize: '48px', margin: '20px 0' }}>{formatTime(timeLeft)}</h2>
          <button onClick={togglePause} style={{ padding: '10px 20px', fontSize: '16px' }}>
            {isRunning ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={handleReset}
            style={{ marginLeft: '10px', padding: '10px 20px', fontSize: '16px' }}
          >
            Reset
          </button>
        </>
      )}
    </div>
  );
}

export default Pomodoro;
