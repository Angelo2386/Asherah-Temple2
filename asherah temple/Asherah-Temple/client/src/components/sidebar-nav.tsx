import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { Menu, X, Home, Infinity, Circle, Heart, Trees, Leaf, Network, Globe, Play, Music, Star, Zap, RotateCcw, House } from 'lucide-react';

const navItems = [
  { id: 'video', label: 'Sacred Teachings', icon: '' },
  { id: 'creation-story', label: 'The Origin Story', icon: 'Circle' },
  { id: 'simple-six', label: 'Simple Six', icon: 'Star' },
  { id: 'magick-principles', label: 'Magick & Principles', icon: 'Zap' },
  { id: 'symphony', label: 'Cosmic Symphony', icon: 'Music' },
  { id: 'eternal-recurrence', label: 'Eternal Return', icon: 'RotateCcw' },
  { id: 'going-home', label: 'Going Home', icon: 'House' },
  { id: 'reflection', label: 'Universal Connection', icon: 'Globe' },
];

const iconMap = {
  Play,
  Music,
  Infinity,
  Circle,
  Heart,
  Trees,
  Leaf,
  Network,
  Globe,
  Star,
  Zap,
  RotateCcw,
  House,
};

export function SidebarNav() {
  const [activeSection, setActiveSection] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  
  // Mobile detection is now working properly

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
      setIsOpen(false); // Close mobile menu after navigation
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    <>
      {/* Desktop hamburger navigation - same as mobile but positioned differently */}
      <div className="hidden md:block">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="desktop-nav-trigger fixed top-4 right-4 z-50 border-red-500/30 bg-red-900/90 hover:bg-red-800/90 text-red-100 hover:text-white backdrop-blur-sm min-h-12 min-w-12"
              style={{ backdropFilter: 'blur(10px)' }}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 bg-gray-900/95 backdrop-blur-sm border-red-500/20">
            <SheetHeader>
              <SheetTitle className="font-display text-xl text-red-400">Navigation</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-2">
              <button
                onClick={scrollToTop}
                className="w-full text-left px-3 py-3 rounded-md text-sm transition-colors hover:text-red-400 hover:bg-red-900/50 text-gray-300 border-b border-red-700/50 mb-4 flex items-center"
              >
                <Home className="mr-3 h-5 w-5 text-red-400" />
                <span className="font-medium">Home</span>
              </button>
              {navItems.map((item) => {
                const IconComponent = iconMap[item.icon as keyof typeof iconMap];
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-3 py-3 rounded-md text-sm transition-colors hover:text-red-400 hover:bg-red-900/50 flex items-center ${
                      activeSection === item.id ? 'text-red-400 bg-red-500/20 border-l-4 border-red-400' : 'text-gray-300'
                    }`}
                  >
                    {IconComponent && <IconComponent className="mr-3 h-5 w-5 text-red-400" />}
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Mobile sidebar with sheet */}
      <div className="md:hidden">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="mobile-sidebar-trigger fixed top-4 right-4 z-50 border-red-500/30 bg-red-900/90 hover:bg-red-800/90 text-red-100 hover:text-white backdrop-blur-sm min-h-12 min-w-12 block md:hidden"
              style={{ backdropFilter: 'blur(10px)' }}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation</span>
            </Button>
          </SheetTrigger>
        <SheetContent side="right" className="w-80 bg-gray-900/95 backdrop-blur-sm border-red-500/20">
          <SheetHeader>
            <SheetTitle className="font-display text-xl text-red-400">Navigation</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-2">
            <button
              onClick={scrollToTop}
              className="w-full text-left px-3 py-3 rounded-md text-sm transition-colors hover:text-red-400 hover:bg-red-900/50 text-gray-300 border-b border-red-700/50 mb-4 flex items-center"
            >
              <Home className="mr-3 h-5 w-5 text-red-400" />
              <span className="font-medium">Home</span>
            </button>
            {navItems.map((item) => {
              const IconComponent = iconMap[item.icon as keyof typeof iconMap];
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3 py-3 rounded-md text-sm transition-colors hover:text-red-400 hover:bg-red-900/50 flex items-center ${
                    activeSection === item.id ? 'text-red-400 bg-red-500/20 border-l-4 border-red-400' : 'text-gray-300'
                  }`}
                >
                  {IconComponent && <IconComponent className="mr-3 h-5 w-5 text-red-400" />}
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </SheetContent>
        </Sheet>
      </div>
    </>
  );
}