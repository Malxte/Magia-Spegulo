import React from 'react';
import { Rnd } from 'react-rnd';
import './WidgetWrapper.css';

interface WidgetWrapperProps {
  title: string;
  children: React.ReactNode;
  initialWidth: number;
  initialHeight: number;
  initialX: number;
  initialY: number;
  onClose: () => void; // Add this line
}

const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
  title,
  children,
  initialWidth,
  initialHeight,
  initialX,
  initialY,
  onClose, // Add this line
}) => {
  return (
    <Rnd
      default={{
        x: initialX,
        y: initialY,
        width: initialWidth,
        height: initialHeight,
      }}
      minWidth={200}
      minHeight={150}
      dragHandleClassName="widget-header"
      cancel=".widget-close-button" // Prevent dragging on the close button
      className="widget-wrapper"
    >
      <div className="widget-header">
        <span className="widget-title">{title}</span>
        {/* Add the close button */}
        <button className="widget-close-button" onClick={onClose}>×</button>
      </div>
      <div className="widget-content">
        {children}
      </div>
    </Rnd>
  );
};

export default WidgetWrapper;
