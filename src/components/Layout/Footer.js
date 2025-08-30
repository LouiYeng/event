import React from 'react';
import { FaHeart } from 'react-icons/fa';
import './Layout.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <p className="copyright">
            ©2025 Louis Mwangi Muhoro. Made with <FaHeart className="heart-icon" /> for event management.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;