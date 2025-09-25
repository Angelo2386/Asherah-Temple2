import { useState, useEffect } from 'react';

const navItems = [
  { id: 'void', label: 'The Void' },
  { id: 'duality', label: 'Duality' },
  { id: 'union', label: 'Union' },
  { id: 'deities', label: 'Deities' },
  { id: 'garden', label: 'Garden' },
  { id: 'tapestry', label: 'Tapestry' },
  { id: 'reflection', label: 'Reflection' },
];

export function FloatingNav() {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const updateActiveSection = () => {
      const sections = document.querySelectorAll('section[id]');
      let current = '';
      
      sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top;
        if (sectionTop <= 100) {
          current = section.id;
        }
      });

      setActiveSection(current);
    };

    window.addEventListener('scroll', updateActiveSection);
    updateActiveSection();

    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  const handleNavClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="floating-nav fixed top-4 left-1/2 transform -translate-x-1/2 z-40 px-6 py-3 rounded-full">
      <div className="flex items-center space-x-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            className={`text-sm transition-colors hover:text-red-400 ${
              activeSection === item.id ? 'text-red-400' : 'text-gray-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
