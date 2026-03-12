import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, ChevronDown } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";

const QuoteModal = ({ isOpen, onClose, selectedProduct = "", isProductReadOnly = true }) => {
    const [formData, setFormData] = useState({
        name: "",
        mobile: "",
        email: "",
        company: "",
        quantity: "100-500",
        message: "",
        attachment: null,
        productNameFallback: selectedProduct || ""
    });
    const [errors, setErrors] = useState({});
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [recaptchaToken, setRecaptchaToken] = useState("");
    const [cooldownTime, setCooldownTime] = useState(0);
    const recaptchaRef = useRef(null);

    // Sync selectedProduct prop to form if it changes, primarily for read-only mode
    React.useEffect(() => {
        if (isOpen) {
            setFormData(prev => ({ ...prev, productNameFallback: selectedProduct || "", attachment: null }));
            setIsSubmitted(false);
            setErrors({});
            setRecaptchaToken("");
            if (recaptchaRef.current) recaptchaRef.current.reset();

            // Check for cooldown on open
            const lastSubmit = localStorage.getItem('venba_quote_last_submit');
            if (lastSubmit) {
                const timeElapsed = Math.floor((Date.now() - parseInt(lastSubmit)) / 1000);
                if (timeElapsed < 30) {
                    setCooldownTime(30 - timeElapsed);
                }
            }
        }
    }, [isOpen, selectedProduct]);

    // Cooldown countdown timer
    useEffect(() => {
        let timer;
        if (cooldownTime > 0) {
            timer = setInterval(() => {
                setCooldownTime(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [cooldownTime]);

    const validate = () => {
        let newErrors = {};

        const hasScriptTags = (str) => /<[^>]*>?/gm.test(str);

        if (!formData.name.trim()) newErrors.name = "Name is required";
        else if (formData.name.trim().length > 50) newErrors.name = "Max 50 characters allowed";
        else if (hasScriptTags(formData.name)) newErrors.name = "Invalid characters detected";

        if (!formData.mobile.trim()) newErrors.mobile = "Mobile number is required";
        else if (!/^\d{10}$/.test(formData.mobile.trim())) newErrors.mobile = "Invalid 10-digit number";

        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
        else if (formData.email.trim().length > 100) newErrors.email = "Max 100 characters allowed";

        if (formData.company && hasScriptTags(formData.company)) newErrors.company = "Invalid characters detected";
        if (formData.message && hasScriptTags(formData.message)) newErrors.message = "Invalid characters detected";

        // Validate product name if user can type it
        if (!isProductReadOnly) {
            if (!formData.productNameFallback.trim()) {
                newErrors.productNameFallback = "Product is required";
            } else if (hasScriptTags(formData.productNameFallback)) {
                newErrors.productNameFallback = "Invalid characters detected";
            }
        }

        if (!recaptchaToken) {
            newErrors.recaptcha = "Please complete the reCAPTCHA";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === "attachment" && files && files.length > 0) {
            const file = files[0];
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({ ...prev, attachment: "Invalid file type. Only JPG, PNG, WEBP allowed." }));
                setFormData(prev => ({ ...prev, attachment: null }));
                e.target.value = null;
                return;
            }
            if (file.size > 10 * 1024 * 1024) { // 10MB
                setErrors(prev => ({ ...prev, attachment: "File too large. Maximum size is 10MB." }));
                setFormData(prev => ({ ...prev, attachment: null }));
                e.target.value = null;
                return;
            }
            setErrors(prev => ({ ...prev, attachment: "" }));
            setFormData(prev => ({ ...prev, attachment: file }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (cooldownTime > 0) return;

        // Honeypot check
        const honey = new FormData(e.target).get("_honey");
        if (honey) return; // Silent rejection for bots

        if (!validate()) return;

        setIsLoading(true);

        try {
            const submissionData = new FormData();
            submissionData.append("name", formData.name);
            submissionData.append("mobile", formData.mobile);
            submissionData.append("email", formData.email);
            submissionData.append("company", formData.company);
            submissionData.append("quantity", formData.quantity);
            submissionData.append("message", formData.message);

            const finalProduct = isProductReadOnly ? selectedProduct : formData.productNameFallback;
            submissionData.append("product_name", finalProduct);
            submissionData.append("_subject", `New Quote Request: ${finalProduct || 'General'}`);
            submissionData.append("_template", "table");
            submissionData.append("_captcha", "false");

            // ReCAPTCHA is validated on the client side to block the submit attempt.
            // Since this is a static site to FormSubmit, we block it early here.

            if (formData.attachment) {
                submissionData.append("attachment", formData.attachment);
            }

            const response = await fetch("https://formsubmit.co/getpack@venbapack.com", {
                method: "POST",
                body: submissionData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                setIsSubmitted(true);
                setFormData({
                    name: "",
                    mobile: "",
                    email: "",
                    company: "",
                    quantity: "100-500",
                    message: "",
                    attachment: null,
                    productNameFallback: ""
                });

                localStorage.setItem('venba_quote_last_submit', Date.now().toString());
                setCooldownTime(30);

                setTimeout(() => {
                    onClose();
                }, 2000);
            }
        } catch (error) {
            console.error("Submission error suppressed for security reasons");
            setErrors({ general: "Error sending request. Please try again later." });
        } finally {
            setIsLoading(false);
        }
    };

    const onRecaptchaChange = (value) => {
        setRecaptchaToken(value);
        if (errors.recaptcha) {
            setErrors(prev => ({ ...prev, recaptcha: "" }));
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-xl bg-white rounded-[32px] shadow-2xl overflow-y-auto z-10 max-h-[90vh]"
                    >
                        <div className="p-6 md:p-10">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            {!isSubmitted ? (
                                <>
                                    <div className="mb-8">
                                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-tight mb-2">
                                            Request <span className="text-blue-600">Customization</span>
                                        </h2>
                                        <p className="text-slate-500 font-medium tracking-tight">
                                            Tell us about your requirements{selectedProduct ? ` for ` : '.'}
                                            {selectedProduct && <span className="text-blue-600 font-bold">{selectedProduct}</span>}
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
                                        {/* Honeypot */}
                                        <input type="text" name="_honey" style={{ display: 'none' }} />

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Name */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Name *</label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    maxLength="50"
                                                    disabled={isLoading || cooldownTime > 0}
                                                    placeholder="John Doe"
                                                    className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.name ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium`}
                                                />
                                                {errors.name && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.name}</p>}
                                            </div>

                                            {/* Mobile */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Mobile *</label>
                                                <input
                                                    type="tel"
                                                    name="mobile"
                                                    value={formData.mobile}
                                                    onChange={handleChange}
                                                    maxLength="10"
                                                    disabled={isLoading || cooldownTime > 0}
                                                    placeholder="9876543210"
                                                    className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.mobile ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium`}
                                                />
                                                {errors.mobile && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.mobile}</p>}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Product Name */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Product{isProductReadOnly ? "" : " *"}</label>
                                                <input
                                                    type="text"
                                                    name="productNameFallback"
                                                    readOnly={isProductReadOnly}
                                                    value={isProductReadOnly ? selectedProduct : formData.productNameFallback}
                                                    onChange={!isProductReadOnly ? handleChange : undefined}
                                                    maxLength="100"
                                                    disabled={isLoading || cooldownTime > 0}
                                                    placeholder={!isProductReadOnly ? "Enter product name" : ""}
                                                    className={`w-full px-5 py-3.5 ${isProductReadOnly ? 'bg-slate-100 text-slate-500 cursor-not-allowed uppercase font-bold' : 'bg-slate-50 text-slate-800 font-medium'} border ${errors.productNameFallback ? 'border-red-300' : 'border-slate-200'} rounded-2xl transition-all`}
                                                />
                                                {errors.productNameFallback && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.productNameFallback}</p>}
                                            </div>

                                            {/* Company */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Company (Optional)</label>
                                                <input
                                                    type="text"
                                                    name="company"
                                                    value={formData.company}
                                                    onChange={handleChange}
                                                    maxLength="100"
                                                    disabled={isLoading || cooldownTime > 0}
                                                    placeholder="Indus Ltd."
                                                    className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.company ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium`}
                                                />
                                                {errors.company && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.company}</p>}
                                            </div>
                                        </div>

                                        {/* Email */}
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Email Address *</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                maxLength="100"
                                                disabled={isLoading || cooldownTime > 0}
                                                placeholder="your@email.com"
                                                className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.email ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium`}
                                            />
                                            {errors.email && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.email}</p>}
                                        </div>

                                        {/* Quantity Dropdown */}
                                        <div className="space-y-1 relative">
                                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Estimated Quantity *</label>
                                            <select
                                                name="quantity"
                                                value={formData.quantity}
                                                onChange={handleChange}
                                                disabled={isLoading || cooldownTime > 0}
                                                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium appearance-none cursor-pointer"
                                            >
                                                <option value="100-500">100 - 500 units</option>
                                                <option value="500-1000">500 - 1,000 units</option>
                                                <option value="1000-5000">1,000 - 5,000 units</option>
                                                <option value="5000+">5,000+ units</option>
                                                <option value="custom">Looking for long-term contract</option>
                                            </select>
                                            <ChevronDown className="absolute right-5 bottom-4 w-5 h-5 text-slate-400 pointer-events-none" />
                                        </div>

                                        {/* Message */}
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Message (Optional)</label>
                                            <textarea
                                                name="message"
                                                value={formData.message}
                                                onChange={handleChange}
                                                maxLength="500"
                                                rows="3"
                                                disabled={isLoading || cooldownTime > 0}
                                                placeholder="Any specific requirements or dimensions?"
                                                className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.message ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium resize-none`}
                                            ></textarea>
                                            {errors.message && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.message}</p>}
                                        </div>

                                        {/* Pictures (Optional) */}
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Attach Pictures (Optional)</label>
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    name="attachment"
                                                    onChange={handleChange}
                                                    accept="image/jpeg, image/png, image/webp"
                                                    disabled={isLoading || cooldownTime > 0}
                                                    className={`w-full px-5 py-3.5 bg-slate-50 border ${errors.attachment ? 'border-red-300' : 'border-slate-100'} rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 cursor-pointer`}
                                                />
                                            </div>
                                            {errors.attachment ? (
                                                <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1">{errors.attachment}</p>
                                            ) : (
                                                <p className="text-[10px] text-slate-400 font-medium ml-1">Max 10MB. Formats: JPG, PNG, WEBP.</p>
                                            )}
                                        </div>

                                        {/* Anti-spam reCAPTCHA */}
                                        <div className="pt-2">
                                            <ReCAPTCHA
                                                ref={recaptchaRef}
                                                sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" // Google reCAPTCHA v2 Test Key
                                                onChange={onRecaptchaChange}
                                                theme="light"
                                            />
                                            {errors.recaptcha && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider ml-1 mt-1">{errors.recaptcha}</p>}
                                        </div>

                                        {errors.general && (
                                            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium text-center">
                                                {errors.general}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={isLoading || cooldownTime > 0}
                                            className="w-full py-4 bg-[#00008B] text-white rounded-[999px] font-bold text-lg hover:bg-blue-700 transition-all duration-300 shadow-xl shadow-blue-900/10 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group"
                                        >
                                            {isLoading ? (
                                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                            ) : cooldownTime > 0 ? (
                                                <>Wait {cooldownTime}s</>
                                            ) : (
                                                <>Send Request</>
                                            )}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="py-6 flex flex-col items-center text-center"
                                >
                                    <div className="mb-6">
                                        <img
                                            src="/assets/VenbaPack_MainLogo.png"
                                            alt="VenbaPack Logo"
                                            className="h-16 w-auto object-contain brightness-105"
                                        />
                                    </div>

                                    <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6">
                                        <CheckCircle2 className="w-10 h-10" />
                                    </div>

                                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 uppercase tracking-tighter leading-tight mb-2">
                                        Thank you!
                                    </h2>
                                    <p className="text-lg text-slate-600 font-bold">
                                        Your request has been sent successfully.
                                    </p>
                                    <p className="text-slate-400 mt-2 font-medium">
                                        Our team will contact you shortly.
                                    </p>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default QuoteModal;
