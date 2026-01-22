import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { supabase } from '../supabaseClient';

const RegistrationPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const event = location.state?.event;

    // Redirect if no event data
    if (!event) {
        navigate('/#events');
        return null;
    }

    const isBGMI = event.title.includes("BGMI");
    const isFreeFire = event.title.includes("Free Fire");
    const isHackastra = event.title.includes("Hackastra");
    const isFunFusion = event.title.includes("Fun Fusion");
    const isFashionFlex = event.title.includes("Fashion Flex");
    const isTeamEvent = isBGMI || isFreeFire || isHackastra || isFunFusion || isFashionFlex;

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        class: '',
        college: '',
        roll_no: '',
        team_name: '',
        player2_name: '',
        player2_roll_no: '',
        player2_college: '',
        player3_name: '',
        player3_roll_no: '',
        player3_college: '',
        player4_name: '',
        player4_roll_no: '',
        player4_college: '',
        transaction_id: ''
    });
    const [files, setFiles] = useState({
        college_id: null,
        payment_screenshot: null
    });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'phone') {
            const digitsOnly = value.replace(/\\D/g, '').slice(0, 10);
            setFormData({ ...formData, [name]: digitsOnly });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            if (fieldName === 'college_id') {
                if (file.type !== 'application/pdf') {
                    alert('Please upload only PDF files for college ID verification.');
                    return;
                }
            } else if (fieldName === 'payment_screenshot') {
                const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
                if (!allowedTypes.includes(file.type)) {
                    alert('Please upload only JPG, PNG, or PDF files for payment screenshot.');
                    return;
                }
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB.');
                return;
            }

            setFiles({ ...files, [fieldName]: file });
        }
    };

    const uploadFile = async (file, fileName, bucketName = 'college-ids') => {
        if (!file) return null;

        try {
            const fileExt = file.name.split('.').pop();
            const filePath = `${Date.now()}-${fileName}.${fileExt}`;

            const { data, error } = await supabase.storage
                .from(bucketName)
                .upload(filePath, file);

            if (error) throw error;

            return data.path;
        } catch (error) {
            console.error('File upload error:', error);
            throw new Error(`Failed to upload ${fileName}: ${error.message}`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        setMessage('');

        try {
            const { data: eventData, error: eventError } = await supabase
                .from('events')
                .select('id')
                .eq('event_name', event.title)
                .single();

            if (eventError || !eventData) {
                throw new Error("Event not found in database. Please contact admin.");
            }

            setMessage('Uploading documents...');
            const uploadedFiles = {};

            if (files.college_id) {
                uploadedFiles.college_id_url = await uploadFile(files.college_id, `team-${formData.email}`, 'college-ids');
            }

            if (files.payment_screenshot && (isBGMI || isFreeFire)) {
                uploadedFiles.payment_screenshot_url = await uploadFile(files.payment_screenshot, `payment-${formData.email}`, 'payment-screenshots');
            }

            setMessage('Saving registration...');
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                class: formData.class,
                college: formData.college,
                roll_no: formData.roll_no,
                event_id: eventData.id,
                ...uploadedFiles
            };

            // Add payment fields for BGMI/Free Fire
            if (isBGMI) {
                payload.entry_fee = 100;
                payload.transaction_id = formData.transaction_id;
                payload.payment_status = 'pending';
            } else if (isFreeFire) {
                payload.entry_fee = 80;
                payload.transaction_id = formData.transaction_id;
                payload.payment_status = 'pending';
            }

            if (isTeamEvent) {
                payload.team_name = formData.team_name;
                payload.player2_name = formData.player2_name;
                payload.player2_roll_no = formData.player2_roll_no;
                payload.player2_college = formData.player2_college;
                payload.player3_name = formData.player3_name;
                payload.player3_roll_no = formData.player3_roll_no;
                payload.player3_college = formData.player3_college;
                payload.player4_name = formData.player4_name;
                payload.player4_roll_no = formData.player4_roll_no;
                payload.player4_college = formData.player4_college;
            }

            const { error: insertError } = await supabase
                .from('registrations')
                .insert([payload]);

            if (insertError) {
                if (insertError.code === '23505') {
                    throw new Error("You/Team have already registered for this event with this email.");
                }
                throw insertError;
            }

            setStatus('success');
            setMessage('Registration successful! Get ready for the event.');

            // Reset form
            setFormData({
                name: '', email: '', phone: '', class: '', college: '', roll_no: '',
                team_name: '', player2_name: '', player2_roll_no: '', player2_college: '',
                player3_name: '', player3_roll_no: '', player3_college: '',
                player4_name: '', player4_roll_no: '', player4_college: '', transaction_id: ''
            });
            setFiles({ college_id: null, payment_screenshot: null });

        } catch (error) {
            console.error(error);
            setStatus('error');
            setMessage(error.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-void-black text-white">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-void-black/95 backdrop-blur-md border-b border-white/10">
                <div className="container mx-auto px-4 py-4 flex items-center gap-4">
                    <button
                        onClick={() => navigate('/#events')}
                        className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl md:text-2xl font-orbitron font-bold">
                            Register for <span className="text-neon-purple">{event.title}</span>
                        </h1>
                        <p className="text-gray-400 text-xs md:text-sm">Fill in your details to secure your spot</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-8 max-w-2xl">
                {status === 'success' ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-12 text-center"
                    >
                        <CheckCircle size={64} className="text-green-500 mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">Success!</h3>
                        <p className="text-gray-300 mb-6">{message}</p>
                        <button
                            onClick={() => navigate('/#events')}
                            className="px-6 py-3 bg-gradient-to-r from-neon-purple to-cyber-blue text-white rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Back to Events
                        </button>
                    </motion.div>
                ) : (
                    <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        {status === 'error' && (
                            <div className="flex items-start p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200">
                                <AlertCircle size={20} className="mr-3 mt-0.5 flex-shrink-0" />
                                <span>{message}</span>
                            </div>
                        )}

                        {loading && message && (
                            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-200">
                                {message}
                            </div>
                        )}

                        {/* Leader/Individual Info */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-neon-purple">
                                {isTeamEvent ? "Leader Information" : "Your Information"}
                            </h3>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    {isFreeFire ? "IGL Name" : (isTeamEvent ? "Leader Name" : "Full Name")}
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                    placeholder="Enter name"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                        placeholder="your@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleChange}
                                        pattern="[0-9]{10}"
                                        maxLength="10"
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                        placeholder="10-digit number"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Class</label>
                                    <input
                                        type="text"
                                        name="class"
                                        required
                                        value={formData.class}
                                        onChange={handleChange}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                        placeholder="e.g. SYBSCIT"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Roll Number</label>
                                    <input
                                        type="text"
                                        name="roll_no"
                                        required
                                        value={formData.roll_no}
                                        onChange={handleChange}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                        placeholder="e.g. 2023001"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">College</label>
                                <input
                                    type="text"
                                    name="college"
                                    required
                                    value={formData.college}
                                    onChange={handleChange}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                    placeholder="College Name"
                                />
                            </div>

                            {/* College ID Upload */}
                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    {isTeamEvent ? "Team College IDs (All Members in One PDF)" : "College ID (PDF)"}
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => handleFileChange(e, 'college_id')}
                                    className="hidden"
                                    id="college_id_upload"
                                    required
                                />
                                <label
                                    htmlFor="college_id_upload"
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white hover:border-neon-purple transition-all cursor-pointer flex items-center gap-3"
                                >
                                    <Upload size={20} />
                                    {files.college_id ? (
                                        <span className="text-green-400">{files.college_id.name}</span>
                                    ) : (
                                        <span className="text-gray-400">
                                            {isTeamEvent ? "Upload All Team College IDs (PDF, max 5MB)" : "Upload College ID (PDF, max 5MB)"}
                                        </span>
                                    )}
                                </label>
                                {isTeamEvent && (
                                    <p className="text-xs text-gray-400 mt-2">
                                        📄 Combine all team members' college IDs into one PDF
                                    </p>
                                )}
                            </div>

                            {/* Payment Section for BGMI and Free Fire */}
                            {(isBGMI || isFreeFire) && (
                                <div className="space-y-4 p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-lg">
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="text-sm font-bold text-yellow-400">💰 ENTRY FEE REQUIRED</span>
                                        <span className="text-lg font-bold text-white">
                                            ₹{isBGMI ? '100' : '80'}
                                        </span>
                                    </div>
                                    
                                    {/* QR Code */}
                                    <div className="text-center mb-4">
                                        <img 
                                            src="/images/payment-qr.jpg" 
                                            alt="Payment QR Code" 
                                            className="w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 mx-auto rounded-lg border border-white/20"
                                        />
                                        <p className="text-sm text-gray-300 mt-3">
                                            Scan QR code to pay ₹{isBGMI ? '100' : '80'}
                                        </p>
                                        <div className="bg-black/30 rounded-lg p-3 mt-3 border border-white/10 max-w-xs mx-auto">
                                            <p className="text-xs text-gray-400 mb-1">UPI ID:</p>
                                            <p className="text-sm text-white font-mono font-bold">
                                                8591606613@fam
                                            </p>
                                        </div>
                                    </div>

                                    {/* Transaction ID */}
                                    <div>
                                        <label className="block text-sm text-gray-300 mb-2">
                                            Transaction ID *
                                        </label>
                                        <input
                                            type="text"
                                            name="transaction_id"
                                            required
                                            value={formData.transaction_id}
                                            onChange={handleChange}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                            placeholder="Enter UPI Transaction ID"
                                        />
                                    </div>

                                    {/* Payment Screenshot */}
                                    <div>
                                        <label className="block text-sm text-gray-300 mb-2">
                                            Payment Screenshot *
                                        </label>
                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.pdf"
                                            onChange={(e) => handleFileChange(e, 'payment_screenshot')}
                                            className="hidden"
                                            id="payment_screenshot_upload"
                                            required
                                        />
                                        <label
                                            htmlFor="payment_screenshot_upload"
                                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white hover:border-neon-purple transition-all cursor-pointer flex items-center gap-3"
                                        >
                                            <Upload size={20} />
                                            {files.payment_screenshot ? (
                                                <span className="text-green-400">{files.payment_screenshot.name}</span>
                                            ) : (
                                                <span className="text-gray-400">
                                                    Upload Payment Screenshot (JPG, PNG, PDF - max 5MB)
                                                </span>
                                            )}
                                        </label>
                                        <p className="text-xs text-gray-400 mt-2">
                                            📱 Screenshot of successful payment from your UPI app
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Team Members */}
                        {isTeamEvent && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-neon-purple">Team Information</h3>

                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Team Name</label>
                                    <input
                                        type="text"
                                        name="team_name"
                                        required
                                        value={formData.team_name}
                                        onChange={handleChange}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all"
                                        placeholder="Enter Team Name"
                                    />
                                </div>

                                {/* Member 2 */}
                                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                    <h4 className="text-sm font-semibold text-gray-200 mb-3">Member 2</h4>
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            name="player2_name"
                                            required
                                            value={formData.player2_name}
                                            onChange={handleChange}
                                            className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                            placeholder="Member 2 Name"
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                name="player2_roll_no"
                                                required
                                                value={formData.player2_roll_no}
                                                onChange={handleChange}
                                                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                placeholder="Roll Number"
                                            />
                                            <input
                                                type="text"
                                                name="player2_college"
                                                required
                                                value={formData.player2_college}
                                                onChange={handleChange}
                                                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                placeholder="College Name"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Member 3 */}
                                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                    <h4 className="text-sm font-semibold text-gray-200 mb-3">
                                        {isHackastra ? "Member 3 (Optional)" : "Member 3"}
                                    </h4>
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            name="player3_name"
                                            required={!isHackastra}
                                            value={formData.player3_name}
                                            onChange={handleChange}
                                            className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                            placeholder={isHackastra ? "Member 3 Name (Optional)" : "Member 3 Name"}
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                name="player3_roll_no"
                                                required={!isHackastra && formData.player3_name}
                                                value={formData.player3_roll_no}
                                                onChange={handleChange}
                                                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                placeholder="Roll Number"
                                            />
                                            <input
                                                type="text"
                                                name="player3_college"
                                                required={!isHackastra && formData.player3_name}
                                                value={formData.player3_college}
                                                onChange={handleChange}
                                                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                placeholder="College Name"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Member 4 */}
                                {!isHackastra && (
                                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                        <h4 className="text-sm font-semibold text-gray-200 mb-3">
                                            {isFunFusion ? "Member 4 (Optional)" : "Member 4"}
                                        </h4>
                                        <div className="space-y-3">
                                            <input
                                                type="text"
                                                name="player4_name"
                                                required={isFreeFire || isBGMI || isFashionFlex}
                                                value={formData.player4_name}
                                                onChange={handleChange}
                                                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                placeholder="Member 4 Name"
                                            />
                                            <div className="grid grid-cols-2 gap-3">
                                                <input
                                                    type="text"
                                                    name="player4_roll_no"
                                                    required={formData.player4_name && (isFreeFire || isBGMI || isFashionFlex)}
                                                    value={formData.player4_roll_no}
                                                    onChange={handleChange}
                                                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                    placeholder="Roll Number"
                                                />
                                                <input
                                                    type="text"
                                                    name="player4_college"
                                                    required={formData.player4_name && (isFreeFire || isBGMI || isFashionFlex)}
                                                    value={formData.player4_college}
                                                    onChange={handleChange}
                                                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-purple focus:outline-none"
                                                    placeholder="College Name"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-neon-purple to-cyber-blue text-white font-bold font-orbitron tracking-wider rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                        >
                            {loading ? 'REGISTERING...' : 'CONFIRM REGISTRATION'}
                        </button>
                    </motion.form>
                )}
            </div>
        </div>
    );
};

export default RegistrationPage;
