import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChalkboard, 
  faUsers, 
  faMicrophone, // <--- Added Microphone Icon
  faEnvelope,
  faCircleQuestion,
  faGlobe, 
  faLink   
} from '@fortawesome/free-solid-svg-icons';

export default function LandingPage() {
  const navigate = useNavigate();

  // FAQ Toggle State
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      
      {/* 1. NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex justify-between items-center py-4 px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">
              CB
            </div>
            <span className="font-bold text-xl tracking-tight">ClassBoard</span>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="text-gray-600 font-medium hover:text-blue-600 transition-colors px-4 py-2"
            >
              Log In
            </button>
            <button 
              onClick={() => navigate('/signup')}
              className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Sign Up Free
            </button>
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 font-bold rounded-full text-xs uppercase tracking-wide">
            🚀 The Future of Virtual Classrooms
          </div>
          <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1]">
            Teach better, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              anywhere.
            </span>
          </h1>
          {/* UPDATED DESCRIPTION BELOW */}
          <p className="text-xl text-gray-500 max-w-lg leading-relaxed">
            A real-time collaborative whiteboard with built-in <strong>voice</strong>, chat, and teacher controls. Everything you need to manage your digital classroom.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              onClick={() => navigate('/signup')}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 text-center"
            >
              Start Teaching for Free
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-xl font-bold text-lg border-2 border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all text-center"
            >
              Join Existing Class
            </button>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full filter blur-3xl opacity-70 animate-pulse"></div>
          <div className="relative bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
             <div className="bg-gray-50 border-b p-3 flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
             </div>
             <div className="p-8 h-80 flex items-center justify-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
                <div className="text-center space-y-4">
                   <div className="inline-flex p-4 bg-blue-100 text-blue-600 rounded-2xl mb-2 animate-bounce">
                      <FontAwesomeIcon icon={faChalkboard} className="text-4xl" />
                   </div>
                   <p className="font-mono text-gray-400 text-sm">Interactive Whiteboard Active</p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES */}
      <section id="features" className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Everything you need to run a class</h2>
            <p className="text-gray-500 mt-2 text-lg">Powerful features designed for modern education.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={faChalkboard} 
              color="text-blue-600"
              bg="bg-blue-100"
              title="Infinite Whiteboard"
              desc="Draw, write, and upload images on an infinite canvas that syncs instantly across all devices."
            />
            
            {/* UPDATED FEATURE CARD BELOW */}
            <FeatureCard 
              icon={faMicrophone} 
              color="text-purple-600"
              bg="bg-purple-100"
              title="Voice & Text Chat"
              desc="Speak to your class in real-time with crystal-clear audio, or use the integrated chat for text communication."
            />

            <FeatureCard 
              icon={faUsers} 
              color="text-green-600"
              bg="bg-green-100"
              title="Real-Time Collaboration"
              desc="Students can join via code. Teachers can lock/unlock the board to control student participation."
            />
          </div>
        </div>
      </section>

      {/* 4. HELP & CONTACT SECTION */}
      <section className="py-24 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
             <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full mb-4">
                <FontAwesomeIcon icon={faCircleQuestion} className="text-xl" />
             </div>
             <h2 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
             <p className="text-gray-500 mt-2">Have questions? We're here to help.</p>
          </div>

          <div className="space-y-4">
             <FaqItem 
               question="Is ClassBoard free to use?" 
               answer="Yes! You can create unlimited classrooms and invite unlimited students for free." 
               isOpen={openFaq === 0}
               onClick={() => toggleFaq(0)}
             />
             <FaqItem 
               question="Do students need to create an account?" 
               answer="Yes. For security reasons and to save progress, both students and teachers must log in or sign up before joining a class." 
               isOpen={openFaq === 1}
               onClick={() => toggleFaq(1)}
             />
             <FaqItem 
               question="Can I record my sessions?" 
               answer="Currently, we support real-time collaboration. Recording features are coming in the next update!" 
               isOpen={openFaq === 2}
               onClick={() => toggleFaq(2)}
             />
          </div>

          <div className="mt-16 bg-blue-600 rounded-3xl p-10 text-center text-white shadow-xl relative overflow-hidden">
             <div className="relative z-10">
               <h3 className="text-2xl font-bold mb-4">Still have questions?</h3>
               <p className="text-blue-100 mb-8 max-w-lg mx-auto">Our support team is ready to assist you with any technical issues or feature requests.</p>
               <a 
                 href="mailto:support@classboard.com" 
                 className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-50 transition-colors"
               >
                 <FontAwesomeIcon icon={faEnvelope} /> Contact Support
               </a>
             </div>
             <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-x-10 -translate-y-10"></div>
             <div className="absolute bottom-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full translate-x-10 translate-y-10"></div>
          </div>
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="bg-gray-900 text-white pt-20 pb-10 border-t border-gray-800">
         <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
            <div className="col-span-2 md:col-span-1">
               <div className="flex items-center gap-2 mb-4">
                 <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center font-bold">CB</div>
                 <span className="font-bold text-xl">ClassBoard</span>
               </div>
               {/* UPDATED FOOTER TEXT BELOW */}
               <p className="text-gray-400 text-sm leading-relaxed mb-6">
                 Empowering education through real-time collaboration and seamless audio communication.
               </p>
               <div className="flex gap-4">
                  <SocialIcon icon={faGlobe} href="#" /> 
                  <SocialIcon icon={faLink} href="#" />
               </div>
            </div>

            <div>
               <h4 className="font-bold mb-6">Product</h4>
               <ul className="space-y-4 text-sm text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Integration</a></li>
               </ul>
            </div>

            <div>
               <h4 className="font-bold mb-6">Resources</h4>
               <ul className="space-y-4 text-sm text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
               </ul>
            </div>

            <div>
               <h4 className="font-bold mb-6">Company</h4>
               <ul className="space-y-4 text-sm text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
               </ul>
            </div>
         </div>

         <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} ClassBoard Inc. All rights reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
               <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
               <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
         </div>
      </footer>
    </div>
  );
}

// --- SUB COMPONENTS ---

function FeatureCard({ icon, color, bg, title, desc }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow border border-gray-100 group">
      <div className={`w-14 h-14 ${bg} ${color} rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform`}>
        <FontAwesomeIcon icon={icon} />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function FaqItem({ question, answer, isOpen, onClick }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden transition-all hover:border-blue-300">
       <button 
         onClick={onClick}
         className="w-full flex justify-between items-center p-5 text-left bg-white hover:bg-gray-50"
       >
         <span className="font-bold text-gray-800">{question}</span>
         <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600' : 'text-gray-400'}`}>
            ▼
         </span>
       </button>
       {isOpen && (
         <div className="p-5 pt-0 bg-gray-50 text-gray-600 leading-relaxed border-t border-gray-100">
            {answer}
         </div>
       )}
    </div>
  );
}

function SocialIcon({ icon, href }) {
   return (
      <a 
        href={href} 
        target="_blank" 
        rel="noreferrer"
        className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all"
      >
         <FontAwesomeIcon icon={icon} />
      </a>
   );
}