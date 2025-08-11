"use client";

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SlideData } from '@/lib/data/slideshow-data';
import { cn } from '@/lib/utils';

interface HeroSlideshowProps {
  slides: SlideData[];
  autoAdvanceInterval?: number;
  className?: string;
}

export function HeroSlideshow({ 
  slides, 
  autoAdvanceInterval = 5000, 
  className 
}: HeroSlideshowProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
  }, []);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  // Mount detection for hydration safety
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Progress tracking
  useEffect(() => {
    if (!isPlaying || isHovered || slides.length <= 1 || !isMounted) {
      setProgress(0);
      return;
    }

    setProgress(0);
    const startTime = Date.now();
    
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = (elapsed / autoAdvanceInterval) * 100;
      
      if (newProgress >= 100) {
        setProgress(0);
      } else {
        setProgress(newProgress);
      }
    }, 50);

    return () => clearInterval(progressInterval);
  }, [currentSlide, isPlaying, isHovered, autoAdvanceInterval, slides.length, isMounted]);

  // Auto-advance functionality
  useEffect(() => {
    if (!isPlaying || isHovered || slides.length <= 1) return;

    const interval = setInterval(nextSlide, autoAdvanceInterval);
    return () => clearInterval(interval);
  }, [isPlaying, isHovered, nextSlide, autoAdvanceInterval, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft':
          prevSlide();
          break;
        case 'ArrowRight':
          nextSlide();
          break;
        case ' ':
          event.preventDefault();
          togglePlayPause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, togglePlayPause]);

  if (!slides.length) {
    return (
      <div className="relative h-96 bg-gray-200 flex items-center justify-center">
        <p className="text-gray-500">No slides available</p>
      </div>
    );
  }

  const currentSlideData = slides[currentSlide];

  return (
    <div 
      className={cn(
        "relative h-96 md:h-[500px] lg:h-[600px] overflow-hidden rounded-lg bg-gray-900",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="region"
      aria-label="Hero slideshow"
      aria-live="polite"
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={currentSlideData.imageUrl}
          alt={currentSlideData.title}
          fill
          className="object-cover transition-opacity duration-500"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 80vw"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              {currentSlideData.title}
            </h1>
            <p className="text-lg md:text-xl text-gray-200 mb-6 leading-relaxed">
              {currentSlideData.description}
            </p>
            {currentSlideData.ctaText && currentSlideData.ctaLink && (
              <Button 
                asChild
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3"
              >
                <a href={currentSlideData.ctaLink}>
                  {currentSlideData.ctaText}
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="absolute inset-y-0 left-4 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={prevSlide}
          className="h-12 w-12 rounded-full bg-black/20 hover:bg-black/40 text-white border-0"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
      </div>

      <div className="absolute inset-y-0 right-4 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={nextSlide}
          className="h-12 w-12 rounded-full bg-black/20 hover:bg-black/40 text-white border-0"
          aria-label="Next slide"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>

      {/* Play/Pause Control */}
      <div className="absolute top-4 right-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={togglePlayPause}
          className="h-10 w-10 rounded-full bg-black/20 hover:bg-black/40 text-white border-0"
          aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "w-3 h-3 rounded-full transition-all duration-300",
                index === currentSlide
                  ? "bg-white scale-110"
                  : "bg-white/50 hover:bg-white/75"
              )}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentSlide ? 'true' : 'false'}
            />
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      {isPlaying && !isHovered && isMounted && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-black/20">
          <div 
            className="h-full bg-white transition-all duration-100 ease-linear"
            style={{
              width: `${progress}%`
            }}
          />
        </div>
      )}
    </div>
  );
}

export default HeroSlideshow;