import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, Link } from 'react-router-dom';
import QuoteModal from './QuoteModal';

// Asset Imports
import TextileImg from '../assets/Textileindustrty.jpg';
import AgriImg from '../assets/Agri_industry.jpg';
import FMCGImg from '../assets/FMCG.jpg';
import FMDGImg from '../assets/FMDG.jpg';
import ElectricalImg from '../assets/Electronics .jpg';
import GarmentSmallImg from '../assets/textileandgarment.png';
import FMDGMachineImg from '../assets/fmdgmachine.png';
import ElectricalPackageImg from '../assets/electricalpackage.png';

const industries = [
    {
        id: 'textile',
        title: 'Textile & Apparel Industry',
        img: TextileImg,
        description: 'Providing high-strength textile tubes and specialized packaging that protects fabrics during high-speed production and global transit.',
        highlight: 'Superior Strength',
        details: [
            "Heavy-duty paper tubes for fabric rolls",
            "Moisture-resistant outer packaging",
            "Custom edge protectors for finished goods"
        ],
        images: [
            "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80",
            GarmentSmallImg,
            "https://images.unsplash.com/photo-1524234107056-1c1f48f64ab8?w=800&q=80"
        ]
    },
    {
        id: 'agri',
        title: 'Food & Agro Industry',
        img: AgriImg,
        description: 'Engineered ventilated boxes and moisture-resistant rolls designed to preserve the freshness of agricultural products from farm to fork.',
        highlight: 'Freshness Guaranteed',
        details: [
            "Ventilated corrugated boxes for produce",
            "Bulk bins for large-scale grain storage",
            "UV-protected packaging for outdoor storage"
        ],
        images: [
            "https://images.unsplash.com/photo-1595113316349-9fa4eb24f884?w=800&q=80",
            "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800&q=80",
            "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=800&q=80"
        ]
    },
    {
        id: 'fmcg',
        title: 'FMCG Industry',
        img: FMCGImg,
        description: 'Reliable secondary packaging solutions for fast-moving consumer goods, ensuring shelf-ready precision and transit durability.',
        highlight: 'Shelf-Ready Precision',
        details: [
            "Automated packing line compatible boxes",
            "Multi-color printed retail displays",
            "High-crush strength shipping cartons"
        ],
        images: [
            "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=800&q=80",
            "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=800&q=80",
            "https://images.unsplash.com/photo-1506484334402-40ff22e0d467?w=800&q=80"
        ]
    },
    {
        id: 'fmdg',
        title: 'Consumer Durables Industry',
        img: FMDGImg,
        description: 'Specialized packaging for heavy industrial and durable goods, focusing on extreme load-bearing capacity and impact protection.',
        highlight: 'Extreme Load Bearing',
        details: [
            "Double & triple wall corrugated sheets",
            "Heavy-duty timber-hybrid packaging",
            "Anti-static protection for machinery"
        ],
        images: [
            "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&q=80",
            FMDGMachineImg,
            "https://images.unsplash.com/photo-1580674285054-9304e1417ca4?w=800&q=80"
        ]
    },
    {
        id: 'electrical',
        title: 'Electrical Equipment Industry',
        img: ElectricalImg,
        description: 'Precision packaging for delicate electrical components, utilizing ESD-safe materials and advanced cushioning technology.',
        highlight: 'ESD-Safe Protection',
        details: [
            "Custom die-cut inserts for components",
            "Anti-static bubble wrap and rolls",
            "Reinforced boxes for heavy appliances"
        ],
        images: [
            "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&q=80",
            ElectricalPackageImg,
            "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80"
        ]
    },
];

const Industries = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSector, setSelectedSector] = useState("");

    const handleOpenModal = (sectorTitle) => {
        setSelectedSector(sectorTitle);
        setIsModalOpen(true);
    };
    return (
        <section id="sectors" className="relative w-full overflow-hidden bg-slate-50 font-sans">

            {/* --- PREMIUM HERO SECTION --- */}
            <div className="relative w-full pt-32 md:pt-44 pb-16 px-6 overflow-hidden">
                {/* Background Grid Pattern */}
                <div className="absolute top-0 left-0 w-full h-full z-0 opacity-[0.03] pointer-events-none">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>

                {/* World Map Background */}
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg"
                        alt=""
                        className="w-full h-full object-cover grayscale"
                    />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >

                        <h1 className="text-5xl md:text-7xl font-black text-[#001F3F] mb-6 tracking-tight leading-[1.1]">
                            Industries <span className="text-blue-600">We Serve.</span>
                        </h1>
                        <p className="text-slate-600 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed font-medium">
                            Explore our specialized packaging expertise across various sectors. Each industry receives a custom-engineered approach.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* --- SEPARATE INDUSTRY CONTAINERS --- */}
            <div className="max-w-7xl mx-auto px-6 pb-24 space-y-12 md:space-y-16">
                {industries.map((ind, idx) => {
                    const isEven = idx % 2 === 0;
                    return (
                        <motion.div
                            key={ind.id}
                            id={ind.id}
                            initial={{ opacity: 0, y: 60 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-20 bg-white p-8 md:p-12 lg:p-16 rounded-[48px] shadow-[0_20px_60px_rgba(0,0,0,0.05)] border border-slate-100 relative group overflow-hidden`}
                        >
                            {/* Background Decorative Element */}
                            <div className={`absolute top-0 ${isEven ? 'right-0' : 'left-0'} w-1/2 h-full bg-slate-50 opacity-50 -z-0 pointer-events-none`} />

                            {/* Image Container */}
                            <div className="w-full lg:w-1/2 relative z-10">
                                <div className="relative rounded-[32px] overflow-hidden shadow-2xl aspect-[4/3] md:aspect-video lg:aspect-square">
                                    <img
                                        src={ind.img}
                                        alt={ind.title}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                    />
                                    {/* Glass Highlight Overlay */}
                                    <div className="absolute top-6 left-6 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white w-fit max-w-[260px] shadow-lg">
                                        <p className="text-3xl font-black mb-1 whitespace-nowrap">{ind.highlight.split(' ')[0]}</p>
                                        <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">{ind.highlight.split(' ').slice(1).join(' ')}</p>
                                    </div>
                                </div>

                                {/* Secondary Floating Image (Thumbnail) */}
                                <div className={`absolute -bottom-8 ${isEven ? '-right-8' : '-left-8'} hidden md:block w-48 h-48 rounded-[24px] overflow-hidden border-8 border-white shadow-2xl z-20`}>
                                    <img src={ind.images[1]} className="w-full h-full object-cover" alt="" />
                                </div>
                            </div>

                            {/* Content Container */}
                            <div className="w-full lg:w-1/2 relative z-10">
                                <span className="inline-block text-blue-600 font-black text-xs uppercase tracking-[0.4em] mb-4">
                                    Sector {idx + 1}
                                </span>
                                <h3 className="text-4xl md:text-5xl font-black text-[#001F3F] mb-6 leading-tight tracking-tight">
                                    {ind.title}
                                </h3>
                                <p className="text-slate-600 text-lg leading-relaxed mb-10 font-medium">
                                    {ind.description}
                                </p>

                                {/* Feature Checklist */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                                    {ind.details.map((detail, i) => (
                                        <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 group/item hover:bg-white hover:shadow-sm transition-all">
                                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <span className="text-slate-800 font-bold text-sm tracking-tight">{detail}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* GET A QUOTE BUTTON */}
                                <div className="flex justify-center w-full">
                                    <button
                                        onClick={() => handleOpenModal(ind.title)}
                                        className="px-8 py-3.5 bg-[#1E73FF] text-white rounded-xl font-bold hover:bg-[#0B1C2D] transition-colors shadow-lg active:scale-95 flex items-center justify-center"
                                    >
                                        Get a Quote
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* --- CTA SECTION --- */}
            <div className="w-full bg-[#001F3F] py-24 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg"
                        alt=""
                        className="w-full h-full object-cover grayscale invert"
                    />
                </div>
                <div className="max-w-4xl mx-auto px-6 relative z-10 text-center text-white">
                    <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">Ready to Transform Your Packaging?</h2>
                    <p className="text-white/70 text-lg md:text-xl mb-12 font-medium">Get in touch with our industry experts today for a tailored consultation and site visit.</p>
                    <div className="flex justify-center">
                        <Link
                            to="/contact"
                            state={{ scrollTo: "send-message" }}
                            className="px-12 py-5 bg-blue-600 hover:bg-blue-500 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-blue-900/20 text-center text-white"
                        >
                            Contact Us Now
                        </Link>
                    </div>
                </div>
            </div>
            {/* ENQUIRY MODAL */}
            <QuoteModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                selectedProduct={selectedSector}
                isProductReadOnly={true}
            />

        </section>
    );
};

export default Industries;
