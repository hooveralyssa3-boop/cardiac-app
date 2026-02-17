import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Heart, BookOpen, Activity, FileText, GraduationCap, Microscope, FlaskConical } from 'lucide-react'; // Added FlaskConical icon
import StudyGuide from './components/StudyGuide';
import RhythmLessons from './components/RhythmLessons';
import MultipleChoiceQuiz from './components/MultipleChoiceQuiz';
import IdentificationQuiz from './components/IdentificationQuiz'; // New import
import PracticeRhythms from './components/PracticeRhythms'; // New import
import ReferenceGuide from './components/ReferenceGuide';

// Home Component
const Home = () => (
  <div className="p-8 max-w-5xl mx-auto">
    <div className="text-center py-16">
      <div className="inline-flex p-4 bg-red-100 text-red-600 rounded-full mb-6">
        <Heart className="w-12 h-12 fill-current animate-pulse" />
      </div>
      <h1 className="text-5xl font-extrabold mb-6 text-gray-900 tracking-tight">
        Cardiac Study Companion
      </h1>
      <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
        Master cardiac rhythms, ECG interpretation, and nursing interventions.
      </p>
    </div>
    
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Link to="/learn" className="group p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
          <BookOpen size={24} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">Study Guide</h2>
        <p className="text-gray-500 text-sm">Anatomy & ECG Basics</p>
      </Link>

      <Link to="/lessons" className="group p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition-transform">
          <GraduationCap size={24} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">Rhythm Lessons</h2>
        <p className="text-gray-500 text-sm">Deep dive into every rhythm</p>
      </Link>

      <Link to="/identify-quiz" className="group p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
          <Microscope size={24} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">ID Quiz</h2>
        <p className="text-gray-500 text-sm">Identify all rhythms by picture</p>
      </Link>

      <Link to="/quiz" className="group p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 mb-4 group-hover:scale-110 transition-transform">
          <Activity size={24} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">Exam Quiz</h2>
        <p className="text-gray-500 text-sm">NCLEX-style application questions</p>
      </Link>
      
      <Link to="/practice-lab" className="group p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 mb-4 group-hover:scale-110 transition-transform">
          <FlaskConical size={24} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">Practice Lab</h2>
        <p className="text-gray-500 text-sm">Step-by-step rhythm interpretation</p>
      </Link>
    </div>
  </div>
);

function App() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-red-100 selection:text-red-900">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link to="/" className="font-bold text-xl flex items-center gap-2 text-red-600 hover:opacity-80 transition">
            <Heart className="fill-current w-6 h-6" />
            <span className="hidden sm:inline">CardiacApp</span>
          </Link>
          
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg overflow-x-auto">
            {[
              { path: '/learn', label: 'Basics', icon: BookOpen },
              { path: '/lessons', label: 'Rhythms', icon: GraduationCap },
              { path: '/identify-quiz', label: 'ID Quiz', icon: Microscope }, // New nav item
              { path: '/quiz', label: 'Exam Quiz', icon: Activity },
              { path: '/practice-lab', label: 'Practice Lab', icon: FlaskConical }, // New nav item
              { path: '/reference', label: 'Ref', icon: FileText },
            ].map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                  isActive(path)
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="animate-in fade-in duration-500">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<StudyGuide />} />
          <Route path="/lessons" element={<RhythmLessons />} />
          <Route path="/identify-quiz" element={<IdentificationQuiz />} />
          <Route path="/quiz" element={<MultipleChoiceQuiz />} />
          <Route path="/practice-lab" element={<PracticeRhythms />} /> {/* New route */}
          <Route path="/reference" element={<ReferenceGuide />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;