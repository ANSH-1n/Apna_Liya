//components/Navbar.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services', hasDropdown: true },
  { name: 'Pricing', href: '/pricing/video-editing', hasPricingDropdown: true },
  { name: 'Growth AI', href: '/agents' },
  { name: 'Showcase', href: '/showcase', hasShowcaseDropdown: true },
  { name: 'Blog', href: '/blog' },
  { name: 'About Us', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

const serviceItems = [
  { name: 'Social Media, SEO & Ads', href: '/services/digital-marketing' },
  { name: 'Video Editing Showcase', href: '/showcase/video-editing' },
  { name: 'Web Development', href: '/services/web-development' },
  { name: 'Mobile App Development', href: '/services/mobile-development' },
  { name: 'Custom Software Development', href: '/services/custom-software-development' },
];

const pricingItems = [
  { name: 'Video Editing', href: '/pricing/video-editing' },
  { name: 'Social Media Marketing', href: '/pricing/social-media-marketing' },
  { name: 'Website & Software Development', href: '/pricing/web-development' },
];

const showcaseItems = [
  { name: 'Website Portfolio', href: '/showcase/websites' },
  { name: 'Video Editing Portfolio', href: '/showcase/video-editing' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isShowcaseOpen, setIsShowcaseOpen] = useState(false);
  const [openedByClick, setOpenedByClick] = useState(false);
  const [pricingOpenedByClick, setPricingOpenedByClick] = useState(false);
  const [showcaseOpenedByClick, setShowcaseOpenedByClick] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isScrolledRef = useRef(false);
  const particleFieldRef = useRef<HTMLDivElement>(null);
  const mobileNavigationRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pricingDropdownRef = useRef<HTMLDivElement>(null);
  const showcaseDropdownRef = useRef<HTMLDivElement>(null);
  
  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      const nextScrolled = window.scrollY > 50;
      if (isScrolledRef.current === nextScrolled) return;

      isScrolledRef.current = nextScrolled;
      setScrolled(nextScrolled);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isServicesOpen && !isPricingOpen && !isShowcaseOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Dropdown state is shared with the mobile menu. A tap inside a mobile
      // submenu must not be treated as an outside click on the desktop menu.
      if (mobileNavigationRef.current?.contains(target)) return;
      if (isServicesOpen && dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsServicesOpen(false);
        setOpenedByClick(false);
      }
      if (isPricingOpen && pricingDropdownRef.current && !pricingDropdownRef.current.contains(target)) {
        setIsPricingOpen(false);
        setPricingOpenedByClick(false);
      }
      if (isShowcaseOpen && showcaseDropdownRef.current && !showcaseDropdownRef.current.contains(target)) {
        setIsShowcaseOpen(false);
        setShowcaseOpenedByClick(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside, { passive: true });
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isServicesOpen, isPricingOpen, isShowcaseOpen]);
  
  // Keep the lightweight particle parallax in CSS instead of creating a WebGL renderer.
  useEffect(() => {
    const field = particleFieldRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!field || reducedMotion.matches) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (event: PointerEvent) => {
      pointerX = ((event.clientX / window.innerWidth) - 0.5) * 12;
      pointerY = ((event.clientY / window.innerHeight) - 0.5) * 12;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        field.style.setProperty('--particle-pointer-x', `${pointerX}px`);
        field.style.setProperty('--particle-pointer-y', `${pointerY}px`);
        frame = 0;
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleArrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsServicesOpen(!isServicesOpen);
    setOpenedByClick(!isServicesOpen);
  };

  const handlePricingArrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPricingOpen(!isPricingOpen);
    setPricingOpenedByClick(!isPricingOpen);
  };

  const handleShowcaseArrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShowcaseOpen(!isShowcaseOpen);
    setShowcaseOpenedByClick(!isShowcaseOpen);
  };

  const handleServiceHover = () => {
    if (!isServicesOpen) setIsServicesOpen(true);
    if (openedByClick) setOpenedByClick(false);
  };

  const handleServiceLeave = () => {
    if (isServicesOpen && !openedByClick) {
      setIsServicesOpen(false);
    }
  };

  const handlePricingHover = () => {
    if (!isPricingOpen) setIsPricingOpen(true);
    if (pricingOpenedByClick) setPricingOpenedByClick(false);
  };

  const handlePricingLeave = () => {
    if (isPricingOpen && !pricingOpenedByClick) {
      setIsPricingOpen(false);
    }
  };

  const handleShowcaseHover = () => {
    if (!isShowcaseOpen) setIsShowcaseOpen(true);
    if (showcaseOpenedByClick) setShowcaseOpenedByClick(false);
  };

  const handleShowcaseLeave = () => {
    if (isShowcaseOpen && !showcaseOpenedByClick) {
      setIsShowcaseOpen(false);
    }
  };

  return (
    <>
      <div ref={particleFieldRef} className="navbar-particle-field" aria-hidden="true">
        <div className="navbar-particle-cloud" />
      </div>
      
      <header 
        className={`py-4 fixed top-0 w-full z-20 shadow-md transition-all duration-300 
                   ${scrolled ? 'bg-black/70' : 'bg-black/40'} backdrop-blur-md`}
      >
        <div className="container mx-auto flex justify-between items-center px-8">
          <div className="flex items-center z-500">
            <Link href="/" className="flex items-center">
              <Image 
                src="/images/logo_sniper-navbar.png"
                alt="SniperCoders Technologies" 
                width={45} 
                height={45} 
                className="mr-3" 
              />
              <span className="text-lg font-bold text-white">SniperCoders</span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex space-x-6 items-center">
            {navItems.map((item) => (
              <div
                key={item.name}
                className="relative"
                ref={item.hasDropdown ? dropdownRef : item.hasPricingDropdown ? pricingDropdownRef : item.hasShowcaseDropdown ? showcaseDropdownRef : undefined}
                onMouseEnter={item.hasShowcaseDropdown ? handleShowcaseHover : undefined}
                onMouseLeave={item.hasShowcaseDropdown ? handleShowcaseLeave : undefined}
              >
                <div className="flex items-center group">
                  <Link
                    href={item.href}
                    className="uppercase px-3 py-2 text-white hover:text-teal-300 transition-all font-medium tracking-wide relative"
                    onMouseEnter={() => {
                      if (item.hasDropdown) handleServiceHover();
                      if (item.hasPricingDropdown) handlePricingHover();
                    }}
                    onMouseLeave={() => {
                      if (item.hasDropdown) handleServiceLeave();
                      if (item.hasPricingDropdown) handlePricingLeave();
                    }}
                  >
                    {item.name}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-teal-300 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                  {item.hasDropdown && (
                    <button
                      onClick={handleArrowClick}
                      className="text-white hover:text-teal-300 transition-all ml-1 focus:outline-none"
                      aria-label="Toggle services dropdown"
                      aria-expanded={isServicesOpen}
                      aria-controls="desktop-services-dropdown"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        style={{ transform: isServicesOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  )}
                  {item.hasPricingDropdown && (
                    <button
                      onClick={handlePricingArrowClick}
                      className="text-white hover:text-teal-300 transition-all ml-1 focus:outline-none"
                      aria-label="Toggle pricing dropdown"
                      aria-expanded={isPricingOpen}
                      aria-controls="desktop-pricing-dropdown"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        style={{ transform: isPricingOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  )}
                  {item.hasShowcaseDropdown && (
                    <button
                      onClick={handleShowcaseArrowClick}
                      className="text-white hover:text-teal-300 transition-all ml-1 focus:outline-none"
                      aria-label="Toggle showcase dropdown"
                      aria-expanded={isShowcaseOpen}
                      aria-controls="desktop-showcase-dropdown"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        style={{ transform: isShowcaseOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  )}
                </div>
                {item.hasDropdown && (
                    <div
                      id="desktop-services-dropdown"
                      aria-hidden={!isServicesOpen}
                      inert={!isServicesOpen}
                      data-open={isServicesOpen}
                      className="navbar-desktop-dropdown absolute left-0 mt-2 w-64 rounded-lg shadow-xl py-2 z-30 bg-black/80 backdrop-blur-lg border border-teal-900/30"
                      onMouseEnter={handleServiceHover}
                      onMouseLeave={handleServiceLeave}
                    >
                      {serviceItems.map((service) => (
                        <div key={service.name} className="relative group">
                          <Link
                            href={service.href}
                            className="block px-4 py-3 text-white hover:bg-teal-900/50 transition-all relative overflow-hidden"
                            onClick={() => {
                              setIsServicesOpen(false);
                              setOpenedByClick(false);
                            }}
                          >
                            <span className="relative z-10">{service.name}</span>
                            <span className="absolute inset-0 w-0 bg-teal-800/40 group-hover:w-full transition-all duration-300 -z-0"></span>
                          </Link>
                        </div>
                      ))}
                    </div>
                )}
                {item.hasPricingDropdown && (
                    <div
                      id="desktop-pricing-dropdown"
                      aria-hidden={!isPricingOpen}
                      inert={!isPricingOpen}
                      data-open={isPricingOpen}
                      className="navbar-desktop-dropdown absolute left-0 mt-2 w-72 rounded-lg shadow-xl py-2 z-30 bg-black/80 backdrop-blur-lg border border-teal-900/30"
                      onMouseEnter={handlePricingHover}
                      onMouseLeave={handlePricingLeave}
                    >
                      {pricingItems.map((pricing) => (
                        <div key={pricing.name} className="relative group">
                          <Link
                            href={pricing.href}
                            className="block px-4 py-3 text-white hover:bg-teal-900/50 transition-all relative overflow-hidden"
                            onClick={() => {
                              setIsPricingOpen(false);
                              setPricingOpenedByClick(false);
                            }}
                          >
                            <span className="relative z-10">{pricing.name}</span>
                            <span className="absolute inset-0 w-0 bg-teal-800/40 group-hover:w-full transition-all duration-300 -z-0"></span>
                          </Link>
                        </div>
                      ))}
                    </div>
                )}
                {item.hasShowcaseDropdown && (
                  <div
                    id="desktop-showcase-dropdown"
                    aria-hidden={!isShowcaseOpen}
                    inert={!isShowcaseOpen}
                    data-open={isShowcaseOpen}
                    className="navbar-desktop-dropdown absolute left-0 mt-2 w-64 rounded-lg shadow-xl py-2 z-30 bg-black/80 backdrop-blur-lg border border-teal-900/30"
                  >
                    {showcaseItems.map((showcase) => (
                      <div key={showcase.name} className="relative group">
                        <Link
                          href={showcase.href}
                          className="block px-4 py-3 text-white hover:bg-teal-900/50 transition-all relative overflow-hidden"
                          onClick={() => {
                            setIsShowcaseOpen(false);
                            setShowcaseOpenedByClick(false);
                          }}
                        >
                          <span className="relative z-10">{showcase.name}</span>
                          <span className="absolute inset-0 w-0 bg-teal-800/40 group-hover:w-full transition-all duration-300 -z-0"></span>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden inline-flex h-11 w-11 shrink-0 items-center justify-center text-white z-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:outline-offset-2"
            onClick={() => setIsOpen((open) => !open)}
            aria-label="Toggle mobile menu"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-7 h-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>
        </div>
        
        {/* Mobile Navigation */}
            <div
              ref={mobileNavigationRef}
              id="mobile-navigation"
              aria-hidden={!isOpen}
              inert={!isOpen}
              data-open={isOpen}
              className="navbar-mobile-panel lg:hidden w-full bg-black/90 backdrop-blur-md z-40 shadow-lg"
            >
              <div className="navbar-mobile-panel-inner">
              <div className="container mx-auto px-4 py-2">
                <ul className="flex flex-col space-y-1">
                  {navItems.map((item) => (
                    <li key={item.name} className="border-b border-gray-800/50 last:border-0">
                      {item.hasDropdown || item.hasPricingDropdown || item.hasShowcaseDropdown ? (
                        <>
                          <div className="flex justify-between items-center">
                            <Link
                              href={item.href}
                              className="inline-flex min-h-11 w-full items-center uppercase text-white hover:text-teal-300 font-medium"
                              onClick={() => setIsOpen(false)}
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                if (item.hasDropdown) {
                                  setIsServicesOpen(!isServicesOpen);
                                }
                                if (item.hasPricingDropdown) {
                                  setIsPricingOpen(!isPricingOpen);
                                }
                                if (item.hasShowcaseDropdown) {
                                  setIsShowcaseOpen(!isShowcaseOpen);
                                  setShowcaseOpenedByClick(!isShowcaseOpen);
                                }
                              }}
                              className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:outline-offset-2"
                              aria-label={item.hasDropdown ? 'Toggle services submenu' : item.hasPricingDropdown ? 'Toggle pricing submenu' : 'Toggle showcase submenu'}
                              aria-expanded={item.hasDropdown ? isServicesOpen : item.hasPricingDropdown ? isPricingOpen : isShowcaseOpen}
                              aria-controls={item.hasDropdown ? 'mobile-services-dropdown' : item.hasPricingDropdown ? 'mobile-pricing-dropdown' : 'mobile-showcase-dropdown'}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                style={{
                                  transform:
                                    (item.hasDropdown && isServicesOpen) || (item.hasPricingDropdown && isPricingOpen) || (item.hasShowcaseDropdown && isShowcaseOpen)
                                      ? 'rotate(180deg)'
                                      : 'rotate(0deg)',
                                  transition: 'transform 0.3s ease',
                                }}
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>
                            {item.hasDropdown && (
                              <div
                                id="mobile-services-dropdown"
                                aria-hidden={!isServicesOpen}
                                inert={!isServicesOpen}
                                data-open={isServicesOpen}
                                className="navbar-mobile-submenu bg-teal-900/20 rounded-md mb-2"
                              >
                                <div className="navbar-mobile-submenu-inner">
                                {serviceItems.map((service) => (
                                  <Link
                                    key={service.name}
                                    href={service.href}
                                    className="block py-3 px-4 text-sm text-white hover:bg-teal-800/30 transition-all"
                                    onClick={() => {
                                      setIsOpen(false);
                                      setIsServicesOpen(false);
                                    }}
                                  >
                                    {service.name}
                                  </Link>
                                ))}
                                </div>
                              </div>
                            )}
                            {item.hasPricingDropdown && (
                              <div
                                id="mobile-pricing-dropdown"
                                aria-hidden={!isPricingOpen}
                                inert={!isPricingOpen}
                                data-open={isPricingOpen}
                                className="navbar-mobile-submenu bg-teal-900/20 rounded-md mb-2"
                              >
                                <div className="navbar-mobile-submenu-inner">
                                {pricingItems.map((pricing) => (
                                  <Link
                                    key={pricing.name}
                                    href={pricing.href}
                                    className="block py-3 px-4 text-sm text-white hover:bg-teal-800/30 transition-all"
                                    onClick={() => {
                                      setIsOpen(false);
                                      setIsPricingOpen(false);
                                    }}
                                  >
                                    {pricing.name}
                                  </Link>
                                ))}
                                </div>
                              </div>
                            )}
                            {item.hasShowcaseDropdown && (
                              <div
                                id="mobile-showcase-dropdown"
                                aria-hidden={!isShowcaseOpen}
                                inert={!isShowcaseOpen}
                                data-open={isShowcaseOpen}
                                className="navbar-mobile-submenu bg-teal-900/20 rounded-md mb-2"
                              >
                                <div className="navbar-mobile-submenu-inner">
                                  {showcaseItems.map((showcase) => (
                                    <Link
                                      key={showcase.name}
                                      href={showcase.href}
                                      className="block py-3 px-4 text-sm text-white hover:bg-teal-800/30 transition-all"
                                      onClick={() => {
                                        setIsOpen(false);
                                        setIsShowcaseOpen(false);
                                        setShowcaseOpenedByClick(false);
                                      }}
                                    >
                                      {showcase.name}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            )}
                        </>
                      ) : (
                        <Link
                          href={item.href}
                          className="block uppercase py-3 text-white hover:text-teal-300 font-medium"
                          onClick={() => setIsOpen(false)}
                        >
                          {item.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              </div>
            </div>
      </header>
    </>
  );
}
















