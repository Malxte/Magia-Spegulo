import React, { useState, useEffect, lazy } from 'react';
import './WidgetMenu.css';

interface WidgetMenuProps {
  onWidgetSelect: (widget: { name: string, component: React.LazyExoticComponent<React.ComponentType<any>> }) => void;
}

const WidgetMenu: React.FC<WidgetMenuProps> = ({ onWidgetSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  // Store the raw import functions
  const [widgetImports, setWidgetImports] = useState<Record<string, () => Promise<any>>>({});

  useEffect(() => {
    // Use Vite's import.meta.glob to find all potential widget files
    const components = import.meta.glob('/src/components/**/*.tsx');
    const filteredComponents: Record<string, () => Promise<any>> = {};

    for (const path in components) {
      // Exclude wrapper and menu components from the list
      if (!path.includes('widgetMenu') && !path.includes('WidgetWrapper') && !path.includes('Login')) {
        // Extract a clean name, e.g., "news", "bitcoin"
        const nameMatch = path.match(/\/src\/components\/(.*?)\/\1\.tsx/);
        if (nameMatch && nameMatch[1]) {
          const name = nameMatch[1];
          filteredComponents[name] = components[path];
        }
      }
    }
    setWidgetImports(filteredComponents);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleSelect = (name: string) => {
    const componentImport = widgetImports[name];
    if (componentImport) {
      // Create a lazy component and pass it to the App
      const lazyComponent = lazy(componentImport);
      onWidgetSelect({ name, component: lazyComponent });
    }
    setIsOpen(false); // Close menu after selection
  };

  return (
    <div id="widget-menu">
      <button id="widget-menu-button" onClick={toggleMenu}>Add Widget</button>
      {isOpen && (
        <ul id="widget-menu-options">
          {Object.keys(widgetImports).map(name => (
            <li key={name} onClick={() => handleSelect(name)}>
              {name.charAt(0).toUpperCase() + name.slice(1)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default WidgetMenu;