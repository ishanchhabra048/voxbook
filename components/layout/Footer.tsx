import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-bg-primary border-t border-border/60 py-8 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 text-xs text-text-muted">
        <div>
          <span>&copy; {new Date().getFullYear()} Voxbook Book AI. All rights reserved.</span>
        </div>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-accent-primary transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-accent-primary transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-accent-primary transition-colors">Vapi / ElevenLabs</a>
        </div>
      </div>
    </footer>
  );
}
