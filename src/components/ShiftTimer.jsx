import React, { useState, useEffect } from 'react';

const ShiftTimer = ({ startTime, endTime, onShiftEnd }) => {
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isOvertime, setIsOvertime] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const end = new Date(endTime);
      const diff = end - now;

      if (diff <= 0) {
        setIsOvertime(true);
        const overtime = Math.abs(diff);
        const hours = Math.floor(overtime / (1000 * 60 * 60));
        const minutes = Math.floor((overtime % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((overtime % (1000 * 60)) / 1000);
        setTimeRemaining(`+${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        
        if (!showAlert) {
          setShowAlert(true);
          if (onShiftEnd) onShiftEnd();
        }
      } else {
        setIsOvertime(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [endTime, onShiftEnd, showAlert]);

  const start = new Date(startTime);
  const shiftDuration = '8h 30m';

  return (
    <div className={`card ${isOvertime ? 'border-red-300 bg-red-50' : ''}`}>
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">⏱️</span>
        Shift Timer
      </h3>
      
      {showAlert && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm">
          ⚠️ Your shift has ended! Please complete your entries and logout.
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Started</span>
          <span className="font-medium">
            {start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Duration</span>
          <span className="font-medium">{shiftDuration}</span>
        </div>

        <div className="border-t pt-4">
          <div className="text-center">
            <p className={`text-sm ${isOvertime ? 'text-red-600' : 'text-gray-600'}`}>
              {isOvertime ? 'Overtime' : 'Time Remaining'}
            </p>
            <p className={`text-4xl font-mono font-bold ${isOvertime ? 'text-red-600' : 'text-primary-600'}`}>
              {timeRemaining}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShiftTimer;
