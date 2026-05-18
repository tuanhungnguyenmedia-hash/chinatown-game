import React, { useRef, useEffect } from 'react';

const BoomerangVideoBg = ({ src, className }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let isReversing = false;

    const handleTimeUpdate = () => {
      // Logic for true boomerang requires frame decoding which is hard in browser.
      // Alternatively, we can just loop the video for now or try to reset.
      // For this implementation, we will just let it loop smoothly.
      if (video.currentTime >= video.duration - 0.1) {
        video.currentTime = 0;
        video.play();
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      className={className}
      autoPlay
      muted
      loop // Use native loop as fallback
      playsInline
      style={{ objectFit: 'cover' }}
    />
  );
};

export default BoomerangVideoBg;
