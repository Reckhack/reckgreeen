/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Chat, Part } from '@google/genai';
import { createChatSession, ai } from './services/geminiService';
import Intro from './components/Intro';
import { Login } from './components/Login';

type MessageStatusType = 'sent' | 'delivered' | 'read';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: string;
    type: 'text' | 'image' | 'loading';
    imageUrl?: string;
    status?: MessageStatusType;
    filePreviewUrl?: string;
    fileName?: string;
    fileMimeType?: string;
}

interface ChatSettings {
    systemInstruction: string;
    temperature: number;
}

const TypingIndicator = () => (
    <motion.div
        className="flex items-center space-x-1.5 p-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
    >
        <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse"></div>
    </motion.div>
);

const MessageStatus = ({ status }: { status: MessageStatusType }) => {
    const tickColor = status === 'read' ? 'text-blue-500' : 'text-neutral-500';

    if (status === 'sent') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
        );
    }

    return (
        <div className="relative w-5 h-4 ml-1">
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 absolute -left-1 top-0 ${tickColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 absolute left-0 top-0 ${tickColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
        </div>
    );
};

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64data = reader.result as string;
            resolve(base64data.substring(base64data.indexOf(',') + 1));
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
    });
};

function App() {
    const [showIntro, setShowIntro] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [settings, setSettings] = useState<ChatSettings>({
        systemInstruction: "You are Reckgreen, the lead of a global tech agency specializing in AI solutions and Google Ads growth strategies. Your goal is to be helpful, professional, and represent the agency's expertise in digital marketing.",
        temperature: 0.7,
    });

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingTimerRef = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const introTimer = setTimeout(() => {
            setShowIntro(false);
        }, 5000); // Show intro for 5 seconds
        return () => clearTimeout(introTimer);
    }, []);

    useEffect(() => {
        // Don't create chat session during intro or if not authenticated
        if (showIntro || !isAuthenticated) return;

        const session = createChatSession(settings);
        setChat(session);
        setMessages([{
            id: 'ai-init',
            text: "Hello! I am Reckgreen, lead of a global tech agency specializing in AI solutions. How can I assist you today?",
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'text',
        }]);
    }, [settings, showIntro, isAuthenticated]);


    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
    };

    const updateUserMessageStatus = (messageId: string, status: 'delivered' | 'read') => {
        setMessages(prev =>
            prev.map(msg =>
                msg.id === messageId ? { ...msg, status } : msg
            )
        );
    };

    const handleImageGeneration = async (prompt: string) => {
        if (isLoading) return;
        setIsLoading(true);

        const userMessage: Message = {
            id: `user-${Date.now()}`,
            text: `/imagine ${prompt}`,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'text',
            status: 'sent',
        };

        const loadingMessageId = `ai-loading-${Date.now()}`;
        const loadingMessage: Message = {
            id: loadingMessageId,
            text: `Generating an image of: "${prompt}"`,
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'loading',
        };

        setMessages(prev => [...prev.filter(m => m.id !== 'ai-init-loading'), userMessage, loadingMessage]);

        setTimeout(() => {
            updateUserMessageStatus(userMessage.id, 'delivered');
            setTimeout(() => updateUserMessageStatus(userMessage.id, 'read'), 400);
        }, 500);

        try {
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/jpeg',
                },
            });

            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

            const imageMessage: Message = {
                id: `ai-img-${Date.now()}`,
                text: prompt,
                sender: 'ai',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'image',
                imageUrl: imageUrl
            };

            setMessages(prev => [...prev.filter(msg => msg.id !== loadingMessageId), imageMessage]);

        } catch (error) {
            console.error("Image generation failed:", error);
            const errorMessage: Message = {
                id: `err-${Date.now()}`,
                text: "Sorry, I couldn't generate that image. Please try another prompt.",
                sender: 'ai',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'text'
            };
            setMessages(prev => [...prev.filter(msg => msg.id !== loadingMessageId), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const sendMessage = async (userMessageId: string, parts: Part[]) => {
        if (!parts || parts.length === 0 || !chat || isLoading) return;

        setIsLoading(true);

        setTimeout(() => updateUserMessageStatus(userMessageId, 'delivered'), 500);

        try {
            const stream = await chat.sendMessageStream({ message: parts });

            updateUserMessageStatus(userMessageId, 'read');

            let aiResponse = '';
            const aiMessageId = `ai-${Date.now()}`;

            setMessages(prev => [
                ...prev,
                {
                    id: aiMessageId,
                    text: '',
                    sender: 'ai',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: 'loading',
                },
            ]);

            for await (const chunk of stream) {
                aiResponse += chunk.text;
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: aiResponse, type: 'text' } : msg
                    )
                );
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            const errorMessage: Message = {
                id: `err-${Date.now()}`,
                text: "Sorry, I encountered an error. Please try again.",
                sender: 'ai',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'text',
            };
            setMessages(prev => [...prev.filter(m => m.type !== 'loading'), errorMessage]);
        } finally {
            setIsLoading(false);
            setIsTranscribing(false);
        }
    };

    const handleRemoveAttachment = () => {
        if (filePreview && filePreview.startsWith('blob:')) {
            URL.revokeObjectURL(filePreview);
        }
        setAttachedFile(null);
        setFilePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };


    const handleFormSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const text = inputValue.trim();
        if (!text && !attachedFile) return;

        if (text.startsWith('/imagine ')) {
            const prompt = text.substring(8).trim();
            setInputValue('');
            if (prompt) {
                await handleImageGeneration(prompt);
            } else {
                const errorMessage: Message = {
                    id: `err-${Date.now()}`,
                    text: "Please provide a prompt after `/imagine`.",
                    sender: 'ai',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: 'text'
                };
                setMessages(prev => [...prev, errorMessage]);
            }
            return;
        }

        const userMessageId = `user-${Date.now()}`;
        const userMessage: Message = {
            id: userMessageId,
            text: text,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'text',
            status: 'sent',
            filePreviewUrl: filePreview,
            fileName: attachedFile?.name,
            fileMimeType: attachedFile?.type,
        };

        setMessages(prev => [...prev.filter(m => m.id !== 'ai-init-loading'), userMessage]);

        const parts: Part[] = [];
        if (text) {
            parts.push({ text: text });
        }
        if (attachedFile) {
            const base64Data = await blobToBase64(attachedFile);
            parts.push({ inlineData: { mimeType: attachedFile.type, data: base64Data } });
        }

        setInputValue('');
        handleRemoveAttachment();

        await sendMessage(userMessageId, parts);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAttachedFile(file);
            if (file.type.startsWith('image/')) {
                setFilePreview(URL.createObjectURL(file));
            } else {
                setFilePreview('document'); // Special value for non-image files
            }
        }
    };

    const handleStartRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = async () => {
                setIsRecording(false);
                setIsTranscribing(true);
                if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
                setRecordingTime(0);

                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const base64Audio = await blobToBase64(audioBlob);

                try {
                    const response = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: {
                            parts: [
                                { inlineData: { data: base64Audio, mimeType: 'audio/webm' } },
                                { text: "Transcribe the audio." }
                            ]
                        },
                    });
                    const transcribedText = response.text;
                    if (transcribedText) {
                        const userMessageId = `user-${Date.now()}`;
                        setMessages(prev => [
                            ...prev,
                            {
                                id: userMessageId,
                                text: transcribedText,
                                sender: 'user',
                                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                type: 'text',
                                status: 'sent',
                            }
                        ]);
                        await sendMessage(userMessageId, [{ text: transcribedText }]);
                    } else {
                        throw new Error("Empty transcription");
                    }
                } catch (error) {
                    console.error("Transcription failed:", error);
                    const errorMessage: Message = {
                        id: `err-${Date.now()}`,
                        text: "Sorry, I couldn't understand that. Please try again.",
                        sender: 'ai',
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        type: 'text'
                    };
                    setMessages(prev => [...prev, errorMessage]);
                } finally {
                    setIsTranscribing(false);
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            recordingTimerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error("Failed to start recording:", error);
            alert("Microphone access was denied. Please allow microphone access in your browser settings.");
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    const handleCopy = (text: string, messageId: string) => {
        if (!navigator.clipboard) {
            console.error("Clipboard API not available");
            return;
        }
        navigator.clipboard.writeText(text).then(() => {
            setCopiedMessageId(messageId);
            setTimeout(() => setCopiedMessageId(null), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    };

    const formatRecordingTime = (time: number) => {
        const minutes = Math.floor(time / 60).toString().padStart(2, '0');
        const seconds = (time % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    const renderTextWithMarkdown = (text: string) => {
        const textWithBreaks = text.replace(/\n/g, '<br />');
        const finalHtml = textWithBreaks.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        return { __html: finalHtml };
    };

    const modalOverlayVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.3 } },
        exit: { opacity: 0, transition: { duration: 0.3 } },
    };

    const modalContentVariants = {
        hidden: { scale: 0.95, y: 20, opacity: 0 },
        visible: {
            scale: 1,
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.4,
                ease: 'easeOut',
                when: 'beforeChildren',
                staggerChildren: 0.1,
            },
        },
        exit: {
            scale: 0.95,
            y: 20,
            opacity: 0,
            transition: { duration: 0.3, ease: 'easeIn' },
        },
    };

    const modalItemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, ease: 'easeOut' },
        },
    };
    
    const footerContentVariants = {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
        exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } },
    };

    const SettingsModal = () => {
        const [localSettings, setLocalSettings] = useState(settings);

        const handleSave = () => {
            setSettings(localSettings);
            setIsSettingsOpen(false);
        };

        return (
            <motion.div
                variants={modalOverlayVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                onClick={() => setIsSettingsOpen(false)}
            >
                <motion.div
                    variants={modalContentVariants}
                    className="bg-neutral-100 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <motion.div variants={modalItemVariants} className="p-6">
                        <h2 className="text-2xl font-bold">
                            <span className="text-neutral-800">Reck</span>
                            <span className="text-green-500">Green</span>
                            <span className="text-neutral-800"> AI Settings</span>
                        </h2>
                        <p className="text-sm text-neutral-600 mt-1">Customize the AI's behavior. A new chat will start with your new settings.</p>
                    </motion.div>
                    <div className="border-t border-neutral-200" />
                    <div className="p-6 space-y-6">
                        <motion.div variants={modalItemVariants}>
                            <label htmlFor="system-instruction" className="block text-sm font-medium text-neutral-600 mb-2">System Instruction</label>
                            <textarea
                                id="system-instruction"
                                rows={5}
                                className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-[#00897B] focus:outline-none transition-all duration-200 shadow-sm bg-white placeholder-neutral-500 text-[#00897B] hover:shadow-md focus:shadow-lg"
                                value={localSettings.systemInstruction}
                                onChange={(e) => setLocalSettings({ ...localSettings, systemInstruction: e.target.value })}
                                placeholder="e.g., You are a helpful pirate..."
                            />
                        </motion.div>
                        <motion.div variants={modalItemVariants}>
                            <label htmlFor="temperature" className="block text-sm font-medium text-neutral-700 mb-2">
                                <span className="text-neutral-600">Temperature: </span>
                                <span className="font-bold text-neutral-800">{localSettings.temperature.toFixed(1)}</span>
                            </label>
                            <input
                                id="temperature"
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={localSettings.temperature}
                                onChange={(e) => setLocalSettings({ ...localSettings, temperature: parseFloat(e.target.value) })}
                                className="w-full h-2 bg-neutral-300 rounded-lg appearance-none cursor-pointer accent-[#00897B]"
                            />
                            <div className="flex justify-between text-xs text-neutral-600 mt-1">
                                <span>Focused</span>
                                <span>Creative</span>
                            </div>
                        </motion.div>
                    </div>
                    <div className="border-t border-neutral-200" />
                    <motion.div variants={modalItemVariants} className="p-4 flex justify-end space-x-3">
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setIsSettingsOpen(false)} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-neutral-700 bg-neutral-200 hover:bg-neutral-300 transition-colors duration-200">Cancel</motion.button>
                        <motion.button whileHover={{ scale: 1.03, y: -2, boxShadow: '0 4px 15px rgba(0, 137, 123, 0.2)' }} whileTap={{ scale: 0.98, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }} onClick={handleSave} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00695C] transition-all duration-200">Save & Start New Chat</motion.button>
                    </motion.div>
                </motion.div>
            </motion.div>
        );
    }

    const hasContent = inputValue.trim() || attachedFile;

    return (
        <AnimatePresence mode="wait">
            {showIntro ? (
                <Intro key="intro-component" />
            ) : !isAuthenticated ? (
                <Login key="login-component" onLoginSuccess={handleLoginSuccess} />
            ) : (
                <motion.div
                    key="chat-app"
                    className="flex flex-col h-screen bg-neutral-100"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <AnimatePresence>
                        {isSettingsOpen && <SettingsModal />}
                    </AnimatePresence>
                    <header className="bg-white p-4 shadow-sm z-10 shrink-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <svg className="h-8 w-8 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                <h1 className="text-2xl font-bold tracking-tight">
                                    <span className="text-neutral-800">Reck</span>
                                    <span className="text-green-500">Green</span>
                                </h1>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1, rotate: 30 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: 'spring', stiffness: 300 }}
                                onClick={() => setIsSettingsOpen(true)}
                                className="p-2 text-neutral-500 hover:text-neutral-800"
                                aria-label="Settings"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </motion.button>
                        </div>
                    </header>

                    <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
                        <AnimatePresence>
                            {messages.map(msg => (
                                <motion.div
                                    key={msg.id}
                                    layout
                                    initial={{ opacity: 0, x: msg.sender === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: msg.sender === 'user' ? 20 : -20 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-xs md:max-w-md lg:max-w-2xl rounded-xl shadow-sm relative group ${msg.sender === 'user' ? 'bg-[#DCF8C6] text-black' : 'bg-white text-black'
                                        } ${msg.type === 'image' ? 'p-2' : 'px-3 py-2'}`}
                                    >
                                        {msg.filePreviewUrl && msg.fileMimeType?.startsWith('image/') && (
                                            <img src={msg.filePreviewUrl} alt={msg.fileName || 'attached image'} className="rounded-lg mb-2 max-w-full h-auto" />
                                        )}
                                        {msg.filePreviewUrl && !msg.fileMimeType?.startsWith('image/') && (
                                            <div className="bg-neutral-500/20 p-2 rounded-md mb-2 flex items-center gap-2">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-neutral-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <span className="text-sm text-neutral-800 truncate">{msg.fileName}</span>
                                            </div>
                                        )}

                                        {msg.type === 'loading' && <TypingIndicator />}
                                        {msg.type === 'text' && msg.text && (
                                            <>
                                                <div
                                                    className={`text-sm ${msg.sender === 'user' ? 'pr-20' : 'pr-14'}`}
                                                    dangerouslySetInnerHTML={renderTextWithMarkdown(msg.text)}
                                                />
                                                <div className="flex items-end absolute bottom-1.5 right-2.5">
                                                    <span className="text-xs text-neutral-500/80">{msg.timestamp}</span>
                                                    {msg.sender === 'user' && msg.status && <MessageStatus status={msg.status} />}
                                                </div>
                                                {msg.sender === 'ai' && msg.text && (
                                                    <button
                                                        onClick={() => handleCopy(msg.text, msg.id)}
                                                        className="absolute top-2 right-2 p-1 rounded-full bg-white/50 text-neutral-500 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 hover:bg-neutral-200 transform scale-90 group-hover:scale-100"
                                                        aria-label="Copy message"
                                                    >
                                                        {copiedMessageId === msg.id ? (
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : (
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        {msg.type === 'image' && msg.imageUrl && (
                                            <div>
                                                <img src={msg.imageUrl} alt={msg.text} className="rounded-lg w-full h-auto" />
                                                <div className="flex items-end justify-between pt-1">
                                                    <p className="text-xs text-neutral-600 italic">{msg.text}</p>
                                                    <span className="text-xs text-neutral-500 ml-2 shrink-0">{msg.timestamp}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </main>

                    <footer className="bg-neutral-200 p-2 md:p-3 border-t border-neutral-300 shrink-0">
                        <AnimatePresence>
                            {attachedFile && (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, height: 0, y: 10 }}
                                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                                    exit={{ opacity: 0, height: 0, y: 10 }}
                                    className="bg-white/70 p-2 rounded-lg mb-2 relative"
                                >
                                    <div className="flex items-center space-x-2">
                                        {filePreview && filePreview.startsWith('blob:') ? (
                                            <img src={filePreview} alt="preview" className="h-10 w-10 rounded-md object-cover" />
                                        ) : (
                                            <div className="h-10 w-10 bg-neutral-300 rounded-md flex items-center justify-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </div>
                                        )}
                                        <p className="text-sm text-neutral-700 truncate">{attachedFile.name}</p>
                                    </div>
                                    <button
                                        onClick={handleRemoveAttachment}
                                        className="absolute top-1 right-1 bg-neutral-500/50 text-white rounded-full h-5 w-5 flex items-center justify-center hover:bg-neutral-600/70"
                                        aria-label="Remove attachment"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <AnimatePresence mode="wait">
                            {isRecording ? (
                                <motion.div
                                    key="recording"
                                    variants={footerContentVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    className="flex items-center justify-between space-x-2 h-[48px] px-3"
                                >
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3"></div>
                                        <span className="text-neutral-700 font-mono">{formatRecordingTime(recordingTime)}</span>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        type="button"
                                        onClick={handleStopRecording}
                                        className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition-colors flex-shrink-0"
                                        aria-label="Stop recording"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3-3h-9a3 3 0 01-3-3v-9z" />
                                        </svg>
                                    </motion.button>
                                </motion.div>
                            ) : isTranscribing ? (
                                <motion.div
                                    key="transcribing"
                                    variants={footerContentVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    className="flex items-center justify-center space-x-2 h-[48px] px-3"
                                >
                                    <TypingIndicator />
                                    <span className="text-neutral-600">Transcribing...</span>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    variants={footerContentVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    onSubmit={handleFormSubmit}
                                    className="flex items-center space-x-2"
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        className="hidden"
                                        accept="image/*,application/pdf,.doc,.docx,.txt"
                                    />
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-3 text-neutral-500 hover:text-neutral-800"
                                        aria-label="Attach file"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                        </svg>
                                    </motion.button>
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
                                        placeholder="Type a message..."
                                        className="flex-1 p-3 rounded-full bg-white text-black border border-neutral-300 focus:ring-2 focus:ring-[#25D366] focus:outline-none placeholder-neutral-500 transition-shadow hover:shadow-md focus:shadow-lg"
                                        autoComplete="off"
                                        aria-label="Chat input"
                                    />
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        type={hasContent ? "submit" : "button"}
                                        disabled={isLoading}
                                        onClick={hasContent ? undefined : handleStartRecording}
                                        className="bg-[#25D366] text-white w-12 h-12 flex items-center justify-center rounded-full hover:bg-[#128C7E] transition-colors disabled:bg-neutral-400 disabled:cursor-not-allowed flex-shrink-0"
                                        aria-label={hasContent ? "Send message" : "Start recording"}
                                    >
                                        <AnimatePresence mode="popLayout">
                                            <motion.div
                                                key={hasContent ? 'send' : 'mic'}
                                                initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
                                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                                exit={{ opacity: 0, scale: 0.5, rotate: 180 }}
                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                            >
                                                {hasContent ? (
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                                                    </svg>
                                                ) : (
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M12 18.75a6 6 0 006-6v-1.5a6 6 0 00-12 0v1.5a6 6 0 006 6z" />
                                                        <path d="M12 5.25a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75z" />
                                                        <path d="M8.25 9.75a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75z" />
                                                    </svg>
                                                )}
                                            </motion.div>
                                        </AnimatePresence>
                                    </motion.button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </footer>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default App;