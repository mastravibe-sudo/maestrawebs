"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

export default function HeroVideo() {
    const videoRef = useRef<HTMLVideoElement>(null);

    // Optional: Unmute after user clicks anywhere on the page
    useEffect(() => {
        const handleUserInteraction = () => {
            if (videoRef.current) {
                videoRef.current.muted = false;
            }
        };

        document.addEventListener("click", handleUserInteraction, { once: true });

        return () => document.removeEventListener("click", handleUserInteraction);
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full h-auto overflow-hidden"
        >
            <video
                ref={videoRef}
                autoPlay
                loop
                muted          // ← Start muted (important for autoplay)
                playsInline
                className="w-full h-full object-cover"
            >
                <source src="/video/maestravibe.mp4" type="video/mp4" />
                Your browser does not support the video tag.
            </video>
        </motion.div>
    );
}