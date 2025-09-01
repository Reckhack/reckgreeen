/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { motion } from 'framer-motion';

const introContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: 0.5,
            when: "beforeChildren",
            staggerChildren: 0.3,
        }
    },
    exit: {
        opacity: 0,
        scale: 0.95,
        transition: { duration: 0.5, ease: 'easeInOut' }
    }
};

const logoVariants = {
    hidden: { opacity: 0, y: -50, scale: 0.5 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', stiffness: 100, damping: 10, duration: 0.8 }
    }
};

const textContainerVariants = {
    hidden: { opacity: 1 }, // Keep container visible
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.5,
        }
    }
}

const letterVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 200, damping: 12 }
    }
};

const taglineVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 1, ease: 'easeOut', delay: 1.5 }
    }
};


const Intro = () => {
    const reckText = "RECK".split('');
    const greenText = "GREEN".split('');

    return (
        <motion.div
            key="intro"
            className="flex flex-col items-center justify-center h-screen bg-neutral-100 overflow-hidden"
            variants={introContainerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
        >
            <motion.div
                 variants={logoVariants}
                 animate={{
                    scale: [1, 1.05, 1],
                    transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 2 }
                 }}
            >
                <svg className="h-16 w-16 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            </motion.div>

            <motion.h1
                variants={textContainerVariants}
                className="text-5xl font-bold tracking-tighter mt-4"
                aria-label="RECKGREEN"
            >
                <span className="inline-block text-black" aria-hidden="true">
                    {reckText.map((char, index) => (
                        <motion.span key={`reck-${index}`} variants={letterVariants} className="inline-block">
                            {char}
                        </motion.span>
                    ))}
                </span>
                <span className="inline-block text-green-500" aria-hidden="true">
                    {greenText.map((char, index) => (
                        <motion.span key={`green-${index}`} variants={letterVariants} className="inline-block">
                            {char}
                        </motion.span>
                    ))}
                </span>
            </motion.h1>

            <motion.p
                variants={taglineVariants}
                className="text-lg text-neutral-600 mt-2"
                animate={{
                    opacity: [1, 0.7, 1],
                    transition: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: 2.5 }
                }}
            >
                Your Google Ad Growth Partner
            </motion.p>
        </motion.div>
    );
};

export default Intro;
