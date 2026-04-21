import { useNavigate } from 'react-router-dom';

export default function FacultyRecruitmentLanding() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#0f172a] text-white font-sans selection:bg-blue-500/30">
            {/* Hero Section */}
            <div className="relative overflow-hidden pt-20 pb-32">
                {/* Background Blobs */}
                <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-emerald-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center">
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                            Shape the Future <br /> of Education
                        </h1>
                        <p className="mt-4 text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                            Join a community of world-class educators and innovators. We're looking for passionate minds to inspire the next generation.
                        </p>
                        <div className="mt-10 flex justify-center gap-4">
                            <button
                                onClick={() => navigate('/faculty-recruitment/apply')}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-all shadow-lg hover:shadow-blue-500/25 active:scale-95"
                            >
                                Apply for Job
                            </button>
                            <button className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/10">
                                View Departments
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-24 bg-slate-900/50 border-y border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon="🚀"
                            title="State-of-the-Art Labs"
                            description="Access to cutting-edge technology and research facilities."
                        />
                        <FeatureCard
                            icon="💡"
                            title="Academic Freedom"
                            description="Pure focus on research and teaching excellence."
                        />
                        <FeatureCard
                            icon="🌍"
                            title="Global Community"
                            description="Collaborate with international experts across disciplines."
                        />
                    </div>
                </div>
            </div>

            {/* Quote Section */}
            <div className="py-24">
                <div className="max-w-3xl mx-auto px-4 text-center">
                    <div className="text-4xl mb-6">"</div>
                    <blockquote className="text-2xl font-medium italic text-slate-300">
                        Teaching is the greatest act of optimism. Join us in building a smarter, more connected world.
                    </blockquote>
                    <div className="mt-6 font-bold text-blue-400">— Dr. Alan Turing, Provost</div>
                </div>
            </div>

            {/* Footer */}
            <footer className="py-12 border-t border-white/5 text-center text-slate-500 text-sm">
                &copy; 2026 UniOS University. All rights reserved. Professional Faculty Recruitment Portal.
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all hover:translate-y-[-4px]">
            <div className="text-4xl mb-4">{icon}</div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-slate-400 leading-relaxed">{description}</p>
        </div>
    );
}
