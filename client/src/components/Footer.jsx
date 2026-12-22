import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FaRobot,
    FaGithub,
    FaTwitter,
    FaLinkedin,
    FaEnvelope,
} from 'react-icons/fa6';

const FOOTER_LINKS = [
    {
        title: 'Product',
        links: [
            { label: 'Start Interview', path: '/interview' },
            { label: 'History & Analytics', path: '/history' },
            { label: 'Pricing & Credits', path: '/credits' },
            { label: 'Resume Upload', path: '/interview' },
        ],
    },
    {
        title: 'Features',
        links: [
            { label: 'AI Answer Evaluation', path: '/interview' },
            { label: 'Voice-to-Text Analysis', path: '/interview' },
            { label: 'Confidence Detection', path: '/interview' },
            { label: 'PDF Reports', path: '/history' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About Us', path: '/' },
            { label: 'Contact', path: '/' },
            { label: 'Privacy Policy', path: '/' },
            { label: 'Terms of Service', path: '/' },
        ],
    },
];

const SOCIALS = [
    { icon: <FaGithub size={18} />, href: 'https://github.com', label: 'GitHub' },
    { icon: <FaTwitter size={18} />, href: 'https://twitter.com', label: 'Twitter' },
    { icon: <FaLinkedin size={18} />, href: 'https://linkedin.com', label: 'LinkedIn' },
    { icon: <FaEnvelope size={18} />, href: 'mailto:hello@example.com', label: 'Email' },
];

function Footer() {
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative w-full mt-32 border-t border-white/[0.06] bg-white/[0.02] backdrop-blur-xl z-10">
            {/* Top glow accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

            <div className="max-w-6xl mx-auto px-4 pt-14 pb-8">
                {/* Main Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
                    {/* Brand Column */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-center text-green-400">
                                <FaRobot size={20} />
                            </div>
                            <span className="text-white font-bold text-lg tracking-tight">
                                HirePulse<span className="text-green-500">.AI</span>
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-6">
                            Hyper-realistic AI mock interviews that analyze your voice,
                            technical depth, and confidence to help you land your dream role.
                        </p>
                        <div className="flex items-center gap-3">
                            {SOCIALS.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                    className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-green-400 hover:border-green-500/30 hover:bg-green-500/10 transition-all duration-300"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link Columns */}
                    {FOOTER_LINKS.map((column, colIndex) => (
                        <div key={colIndex}>
                            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">
                                {column.title}
                            </h4>
                            <ul className="space-y-3">
                                {column.links.map((link, linkIndex) => (
                                    <li key={linkIndex}>
                                        <button
                                            type="button"
                                            onClick={() => navigate(link.path)}
                                            className="text-gray-400 hover:text-green-400 text-sm transition-colors duration-200 text-left"
                                        >
                                            {link.label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-gray-500 text-xs">
                        © {currentYear} HirePulse.AI. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        All systems operational
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;