import React, { useState, Suspense, lazy, useEffect } from 'react';
import Database from "@tauri-apps/plugin-sql";
import WidgetMenu from './components/widgetMenu/WidgetMenu';
import WidgetWrapper from './components/WidgetWrapper/WidgetWrapper';
import { Login } from './components/Login/Login';
import './App.css';

// Define a type for our widget state
interface WidgetState {
  id: number;
  name: string;
  title: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface WidgetSettings {
    user_id: number;
    widget_name: string;
    position_x: number;
    position_y: number;
    width: number;
    height: number;
}

function App() {
  const [widgets, setWidgets] = useState<WidgetState[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [db, setDb] = useState<Database | null>(null);

  useEffect(() => {
    async function loadDb() {
        const db = await Database.load("sqlite:magia-spegulo.db");
        setDb(db);
    }
    loadDb();
  }, []);

  useEffect(() => {
    if (userId && db) {
      db.select<WidgetSettings[]>('SELECT * FROM widget_settings WHERE user_id = $1', [userId]).then(settings => {
        const loadedWidgets = settings.map(setting => {
          const component = lazy(() => import(`./components/${setting.widget_name}/${setting.widget_name}.tsx`));
          return {
            id: Date.now() + Math.random(), // Simple unique ID
            name: setting.widget_name,
            title: setting.widget_name.charAt(0).toUpperCase() + setting.widget_name.slice(1),
            component,
            x: setting.position_x,
            y: setting.position_y,
            width: setting.width,
            height: setting.height,
          };
        });
        setWidgets(loadedWidgets);
      });
    }
  }, [userId, db]);

  const handleLogin = (id: number) => {
    setUserId(id);
  };

  const handleLogout = () => {
    setUserId(null);
    setWidgets([]); // Clear widgets on logout
  };

  const handleWidgetSelect = (widgetInfo: { name: string; component: React.LazyExoticComponent<React.ComponentType<any>> }) => {
    const newWidget: WidgetState = {
      id: Date.now(), // Simple unique ID
      name: widgetInfo.name,
      title: widgetInfo.name.charAt(0).toUpperCase() + widgetInfo.name.slice(1),
      component: widgetInfo.component,
      x: 100 + (widgets.length % 10) * 30,
      y: 100 + (widgets.length % 10) * 30,
      width: 400,
      height: 300,
    };

    if (userId && db) {
        db.execute('INSERT INTO widget_settings (user_id, widget_name, position_x, position_y, width, height) VALUES ($1, $2, $3, $4, $5, $6)', 
        [userId, newWidget.name, newWidget.x, newWidget.y, newWidget.width, newWidget.height]);
    }

    setWidgets([...widgets, newWidget]);
  };

  const closeWidget = (idToClose: number) => {
    const widgetToClose = widgets.find(w => w.id === idToClose);
    if (userId && db && widgetToClose) {
        db.execute('DELETE FROM widget_settings WHERE user_id = $1 AND widget_name = $2', [userId, widgetToClose.name]);
    }
    setWidgets(currentWidgets => currentWidgets.filter(w => w.id !== idToClose));
  };

  const handleWidgetChange = (id: number, newProps: Partial<WidgetState>) => {
    let updatedWidget: WidgetState | undefined;
    const newWidgets = widgets.map(widget => {
        if (widget.id === id) {
            updatedWidget = { ...widget, ...newProps };
            return updatedWidget;
        }
        return widget;
    });
    setWidgets(newWidgets);

    if (userId && db && updatedWidget) {
        db.execute('INSERT OR REPLACE INTO widget_settings (user_id, widget_name, position_x, position_y, width, height) VALUES ($1, $2, $3, $4, $5, $6)', 
        [userId, updatedWidget.name, updatedWidget.x, updatedWidget.y, updatedWidget.width, updatedWidget.height]);
    }
  }

  if (!userId) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <WidgetMenu onWidgetSelect={handleWidgetSelect} />

      <main className="widget-canvas">
        {widgets.map(widget => {
          const WidgetComponent = widget.component;
          const widgetProps = widget.name === 'Menu' ? { onLogout: handleLogout } : {};
          return (
            <WidgetWrapper
              key={widget.id}
              title={widget.title}
              initialX={widget.x}
              initialY={widget.y}
              initialWidth={widget.width}
              initialHeight={widget.height}
              onClose={() => closeWidget(widget.id)}
              onUpdate={(newProps) => handleWidgetChange(widget.id, newProps)}
            >
              <Suspense fallback={<div>Loading...</div>}>
                <WidgetComponent {...widgetProps} />
              </Suspense>
            </WidgetWrapper>
          );
        })}
      </main>
    </div>
  );
}

export default App;
