import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const CustomCursor = () => {

    const tailRef = useRef(null);
    const [isHovering, setIsHovering] = useState(false);
    const mousePos = useRef({ x: 0, y: 0 });
    const tailPos = useRef({ x: 0, y: 0 });

    useEffect(() => {

        const tail = tailRef.current;

        const moveCursor = (e) => {
            mousePos.current = { x: e.clientX, y: e.clientY };


        };

        // Animate tail line to follow cursor with delay
        const animateTail = () => {
            const dx = mousePos.current.x - tailPos.current.x;
            const dy = mousePos.current.y - tailPos.current.y;

            // Smooth follow with easing
            tailPos.current.x += dx * 0.15;
            tailPos.current.y += dy * 0.15;

            // Calculate angle between cursor and tail
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);

            // Calculate distance for tail length
            const distance = Math.sqrt(dx * dx + dy * dy);
            const tailLength = Math.min(distance, 100); // Max length of 100px

            if (tail) {
                gsap.set(tail, {
                    x: tailPos.current.x,
                    y: tailPos.current.y,
                    rotation: angle + 90, // +90 to make it vertical
                    scaleY: tailLength / 50, // Scale based on distance
                    opacity: Math.min(distance / 50, 1), // Fade in based on movement
                });
            }

            requestAnimationFrame(animateTail);
        };

        animateTail();

        const handleHoverStart = () => setIsHovering(true);
        const handleHoverEnd = () => setIsHovering(false);

        window.addEventListener('mousemove', moveCursor);

        // Add event listeners to clickable elements
        const clickables = document.querySelectorAll('a, button, .clickable');
        clickables.forEach((el) => {
            el.addEventListener('mouseenter', handleHoverStart);
            el.addEventListener('mouseleave', handleHoverEnd);
        });

        // Observer for dynamic elements
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(() => {
                const newClickables = document.querySelectorAll('a, button, .clickable');
                newClickables.forEach((el) => {
                    el.removeEventListener('mouseenter', handleHoverStart);
                    el.removeEventListener('mouseleave', handleHoverEnd);
                    el.addEventListener('mouseenter', handleHoverStart);
                    el.addEventListener('mouseleave', handleHoverEnd);
                });
            });
        });

        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            clickables.forEach((el) => {
                el.removeEventListener('mouseenter', handleHoverStart);
                el.removeEventListener('mouseleave', handleHoverEnd);
            });
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        const tail = tailRef.current;

        if (isHovering && tail) {
            // Make tail more vibrant on hover
            gsap.to(tail, {
                scaleX: 1.5, // Make it slightly thicker on hover
                duration: 0.2
            });
        } else if (tail) {
            gsap.to(tail, {
                scaleX: 1,
                duration: 0.2
            });
        }
    }, [isHovering]);

    return (
        <>
            {/* Tail Line */}
            <div
                ref={tailRef}
                className="hidden md:block fixed top-0 left-0 w-1 h-12 pointer-events-none z-[9999]"
                style={{
                    background: 'linear-gradient(180deg, rgba(168, 85, 247, 0.8) 0%, rgba(168, 85, 247, 0) 100%)',
                    transformOrigin: 'top center',
                    transform: 'translate(-50%, -50%)',
                }}
            />

        </>
    );
};

export default CustomCursor;
