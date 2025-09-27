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
  onClose: () => void;
  onUpdate: (newProps: { x: number; y: number; width: number; height: number }) => void;
}

const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
  title,
  children,
  initialWidth,
  initialHeight,
  initialX,
  initialY,
  onClose,
  onUpdate,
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
      onDragStop={(e, d) => {
        onUpdate({ x: d.x, y: d.y, width: initialWidth, height: initialHeight });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        onUpdate({
          x: position.x,
          y: position.y,
          width: parseInt(ref.style.width, 10),
          height: parseInt(ref.style.height, 10),
        });
      }}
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
