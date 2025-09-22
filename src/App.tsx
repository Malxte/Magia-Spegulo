import React, { useState, Suspense, lazy } from 'react';
import WidgetMenu from './components/widgetMenu/WidgetMenu';
import WidgetWrapper from './components/WidgetWrapper/WidgetWrapper';
import './App.css';

// Define a type for our widget state
interface WidgetState {
  id: number;
  name: string;
  title: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  initialX: number;
  initialY: number;
  initialWidth: number;
  initialHeight: number;
}

function App() {
  const [widgets, setWidgets] = useState<WidgetState[]>([]);

  // This function will be called by WidgetMenu
  const handleWidgetSelect = (widgetInfo: { name: string; component: React.LazyExoticComponent<React.ComponentType<any>> }) => {
    const newWidget: WidgetState = {
      id: Date.now(), // Simple unique ID
      name: widgetInfo.name,
      title: widgetInfo.name.charAt(0).toUpperCase() + widgetInfo.name.slice(1),
      component: widgetInfo.component,
      // Place new widgets in a cascade
      initialX: 100 + (widgets.length % 10) * 30,
      initialY: 100 + (widgets.length % 10) * 30,
      initialWidth: 400,
      initialHeight: 300,
    };

    setWidgets([...widgets, newWidget]);
  };

  // Function to remove a widget from the state
  const closeWidget = (idToClose: number) => {
    setWidgets(currentWidgets => currentWidgets.filter(w => w.id !== idToClose));
  };

  return (
    <div className="app-container">
      <WidgetMenu onWidgetSelect={handleWidgetSelect} />

      <main className="widget-canvas">
        {widgets.map(widget => {
          const WidgetComponent = widget.component;
          return (
            <WidgetWrapper
              key={widget.id}
              title={widget.title}
              initialX={widget.initialX}
              initialY={widget.initialY}
              initialWidth={widget.initialWidth}
              initialHeight={widget.initialHeight}
              onClose={() => closeWidget(widget.id)} // Pass the close function
            >
              <Suspense fallback={<div>Loading...</div>}>
                <WidgetComponent />
              </Suspense>
            </WidgetWrapper>
          );
        })}
      </main>
    </div>
  );
}

export default App;
