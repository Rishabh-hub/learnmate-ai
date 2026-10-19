import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import { ProtectedRoute, PublicOnlyRoute } from './components/layout/ProtectedRoute';
import { firebaseReady } from './lib/firebase';
import Chat from './pages/Chat';
import Dashboard from './pages/Dashboard';
import Demo from './pages/Demo';
import ExamMode from './pages/ExamMode';
import Flashcards from './pages/Flashcards';
import Landing from './pages/Landing';
import Login from './pages/Login';
import MockTest from './pages/MockTest';
import NotFound from './pages/NotFound';
import Notes from './pages/Notes';
import Planner from './pages/Planner';
import Progress from './pages/Progress';
import Quiz from './pages/Quiz';
import SetupRequired from './pages/SetupRequired';
import Signup from './pages/Signup';
import Upload from './pages/Upload';

export default function App() {
  if (!firebaseReady) return <SetupRequired />;

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/demo" element={<Demo />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/exam-mode" element={<ExamMode />} />
          <Route path="/mock-test" element={<MockTest />} />
          <Route path="/progress" element={<Progress />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
