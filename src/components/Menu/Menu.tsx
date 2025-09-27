import React from 'react';
import './Menu.css';

interface MenuProps {
  onLogout: () => void;
}

const Menu: React.FC<MenuProps> = ({ onLogout }) => {
  return (
    <div className="menu-widget">
      <h3>Menu</h3>
      <button onClick={onLogout}>Logout</button>
    </div>
  );
};

export default Menu;