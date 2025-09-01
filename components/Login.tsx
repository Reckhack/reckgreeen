/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, FormEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginProps {
    onLoginSuccess: () => void;
}

const AnimatedBackground = () => (
    <div className="absolute inset-0 w-full h-full overflow-hidden" aria-hidden="true">
        <motion.div
            animate={{
                x: ['-20%', '20%', '-20%'],
                y: ['-20%', '30%', '-20%'],
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0],
            }}
            transition={{
                duration: 45,
                ease: "easeInOut",
                repeat: Infinity,
                repeatType: "reverse",
            }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/20 rounded-full filter blur-3xl opacity-70"
        />
        <motion.div
             animate={{
                x: ['20%', '-20%', '20%'],
                y: ['20%', '-30%', '20%'],
                scale: [1, 1.3, 1],
                rotate: [0, -90, 0],
            }}
            transition={{
                duration: 55,
                ease: "easeInOut",
                repeat: Infinity,
                repeatType: "reverse",
            }}
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#128C7E]/10 rounded-full filter blur-3xl opacity-70"
        />
    </div>
);

const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-3" aria-hidden="true" focusable="false" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        <path d="M1 1h22v22H1z" fill="none"/>
    </svg>
);

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
);

const EyeSlashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a10.025 10.025 0 013.483-5.225m9.324 9.324a10.025 10.025 0 003.483-5.225c-1.274-4.057-5.064-7-9.543-7a10.025 10.025 0 00-4.302 1.135M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
    </svg>
);


export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const [isSignUp, setIsSignUp] = useState(false);

    // Common state
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Login state
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [forgotPasswordMessage, setForgotPasswordMessage] = useState('');

    // Sign up state
    const [signUpName, setSignUpName] = useState('');
    const [signUpEmail, setSignUpEmail] = useState('');
    const [signUpPassword, setSignUpPassword] = useState('');
    const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
    const [showSignUpPassword, setShowSignUpPassword] = useState(false);
    const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);
    const [passwordMismatchError, setPasswordMismatchError] = useState('');
    
    useEffect(() => {
        if (isSignUp && signUpPassword && signUpConfirmPassword) {
            if (signUpPassword !== signUpConfirmPassword) {
                setPasswordMismatchError('Passwords do not match');
            } else {
                setPasswordMismatchError('');
            }
        } else {
            setPasswordMismatchError('');
        }
    }, [isSignUp, signUpPassword, signUpConfirmPassword]);


    const handleMockAuth = () => {
        setError('');
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            onLoginSuccess();
        }, 1500);
    };

    const handleLoginSubmit = (e: FormEvent) => {
        e.preventDefault();
        handleMockAuth();
    };
    
    const handleSignUpSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (signUpPassword !== signUpConfirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        handleMockAuth();
    }

    const handleForgotPassword = () => {
        setForgotPasswordMessage('Password recovery feature is coming soon.');
        setTimeout(() => {
            setForgotPasswordMessage('');
        }, 4000);
    };
    
    const formVariants = {
        hidden: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
            position: 'absolute',
        }),
        visible: {
            x: 0,
            opacity: 1,
            position: 'relative',
            transition: { duration: 0.4, ease: 'easeInOut' },
        },
        exit: (direction: number) => ({
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
            position: 'absolute',
            transition: { duration: 0.4, ease: 'easeInOut' },
        }),
    };

    return (
        <motion.div
            className="relative flex flex-col items-center justify-center h-screen bg-neutral-100 overflow-hidden p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
        >
            <AnimatedBackground />
            
            <motion.div
                layout
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="relative z-10 w-full max-w-sm p-8 bg-white/70 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="text-center mb-6">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <svg className="h-10 w-10 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        <h1 className="text-3xl font-bold tracking-tighter">
                            <span className="text-black">RECK</span>
                            <span className="text-green-500">GREEN</span>
                        </h1>
                    </div>
                     <p className="text-neutral-600">
                        {isSignUp ? 'Create your account' : 'Sign in to your AI assistant'}
                    </p>
                </div>
                
                <div className="overflow-hidden relative min-h-[400px]">
                    <AnimatePresence mode="wait" custom={isSignUp ? 1 : -1}>
                        {!isSignUp ? (
                             <motion.div
                                key="login"
                                custom={-1}
                                variants={formVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="w-full"
                            >
                                <form onSubmit={handleLoginSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="email" className="sr-only">Email address</label>
                                        <motion.input
                                            whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} id="email" name="email" type="email" autoComplete="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                                            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200"
                                            placeholder="Email address"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label htmlFor="password" className="sr-only">Password</label>
                                        <div className="relative">
                                            <motion.input
                                                whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                                                className="w-full px-4 py-3 pr-10 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200"
                                                placeholder="Password"
                                            />
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                                                {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                                            </motion.button>
                                        </div>
                                        <div className="text-right">
                                           <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={handleForgotPassword} className="text-xs font-medium text-[#075E54] hover:text-[#128C7E] transition-colors">
                                                Forgot Password?
                                           </motion.button>
                                        </div>
                                    </div>
                                    <AnimatePresence>
                                        {error && <motion.p initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -10}} className="text-sm text-red-500 text-center">{error}</motion.p>}
                                        {forgotPasswordMessage && <motion.p initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -10}} className="text-sm text-blue-600 text-center">{forgotPasswordMessage}</motion.p>}
                                    </AnimatePresence>
                                    <div>
                                        <motion.button type="submit" disabled={isLoading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#128C7E] hover:bg-[#075E54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#128C7E] disabled:bg-neutral-400 disabled:cursor-not-allowed transition-all" whileHover={{ scale: 1.03, y: -2, boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)' }} whileTap={{ scale: 0.98, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                                            {isLoading ? 'Signing in...' : 'Sign In'}
                                        </motion.button>
                                    </div>
                                    <div className="flex items-center"><div className="flex-grow border-t border-neutral-300"></div><span className="mx-4 text-sm font-medium text-neutral-500">OR</span><div className="flex-grow border-t border-neutral-300"></div></div>
                                    <div>
                                        <motion.button type="button" onClick={handleMockAuth} disabled={isLoading} className="w-full flex items-center justify-center py-3 px-4 border border-neutral-300 rounded-lg shadow-sm bg-white text-sm font-medium text-neutral-700 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#128C7E] disabled:bg-neutral-200 disabled:cursor-not-allowed transition-colors" whileHover={{ scale: 1.03, y: -2, boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)' }} whileTap={{ scale: 0.98, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                                            <GoogleIcon /> Sign in with Google
                                        </motion.button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : (
                             <motion.div
                                key="signup"
                                custom={1}
                                variants={formVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="w-full"
                            >
                                <form onSubmit={handleSignUpSubmit} className="space-y-4">
                                    <motion.input whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} type="text" placeholder="Full Name" required value={signUpName} onChange={(e) => setSignUpName(e.target.value)} className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200" />
                                    <motion.input whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} type="email" placeholder="Email Address" autoComplete="email" required value={signUpEmail} onChange={(e) => setSignUpEmail(e.target.value)} className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200" />
                                    <div className="relative">
                                        <motion.input whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} type={showSignUpPassword ? 'text' : 'password'} placeholder="Password" autoComplete="new-password" required value={signUpPassword} onChange={(e) => setSignUpPassword(e.target.value)} className="w-full px-4 py-3 pr-10 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200" />
                                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} type="button" onClick={() => setShowSignUpPassword(!showSignUpPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"> {showSignUpPassword ? <EyeSlashIcon /> : <EyeIcon />} </motion.button>
                                    </div>
                                    <div>
                                        <div className="relative">
                                            <motion.input whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02, boxShadow: '0 0 0 2px #25D366' }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} type={showSignUpConfirmPassword ? 'text' : 'password'} placeholder="Confirm Password" autoComplete="new-password" required value={signUpConfirmPassword} onChange={(e) => setSignUpConfirmPassword(e.target.value)} className="w-full px-4 py-3 pr-10 border border-neutral-300 rounded-lg focus:outline-none placeholder-neutral-500 bg-white/80 transition-shadow duration-200" />
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} type="button" onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"> {showSignUpConfirmPassword ? <EyeSlashIcon /> : <EyeIcon />} </motion.button>
                                        </div>
                                        <AnimatePresence>
                                            {passwordMismatchError && (
                                                <motion.p initial={{opacity: 0, y: -5, height: 0}} animate={{opacity: 1, y: 0, height: 'auto'}} exit={{opacity: 0, y: -5, height: 0}} className="text-xs text-red-500 text-left pt-1 pl-1">{passwordMismatchError}</motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                    <AnimatePresence>
                                        {error && <motion.p initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -10}} className="text-sm text-red-500 text-center">{error}</motion.p>}
                                    </AnimatePresence>
                                    <div>
                                        <motion.button type="submit" disabled={isLoading || !!passwordMismatchError} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#128C7E] hover:bg-[#075E54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#128C7E] disabled:bg-neutral-400 disabled:cursor-not-allowed transition-all" whileHover={{ scale: 1.03, y: -2, boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)' }} whileTap={{ scale: 0.98, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                                            {isLoading ? 'Creating account...' : 'Sign Up'}
                                        </motion.button>
                                    </div>
                                    <div className="flex items-center"><div className="flex-grow border-t border-neutral-300"></div><span className="mx-4 text-sm font-medium text-neutral-500">OR</span><div className="flex-grow border-t border-neutral-300"></div></div>
                                    <div>
                                        <motion.button type="button" onClick={handleMockAuth} disabled={isLoading} className="w-full flex items-center justify-center py-3 px-4 border border-neutral-300 rounded-lg shadow-sm bg-white text-sm font-medium text-neutral-700 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#128C7E] disabled:bg-neutral-200 disabled:cursor-not-allowed transition-colors" whileHover={{ scale: 1.03, y: -2, boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)' }} whileTap={{ scale: 0.98, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                                            <GoogleIcon /> Sign up with Google
                                        </motion.button>
                                    </div>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                
                <div className="mt-6 text-center">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => { setIsSignUp(!isSignUp); setError(''); setPasswordMismatchError(''); }}
                        className="text-sm font-medium text-[#075E54] hover:text-[#128C7E] transition-colors"
                    >
                        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </motion.button>
                </div>
            </motion.div>
        </motion.div>
    );
};
