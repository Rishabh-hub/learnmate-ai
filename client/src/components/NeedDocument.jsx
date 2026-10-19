import { Link } from 'react-router-dom';
import { buttonClasses } from './ui/Button';
import EmptyState from './ui/EmptyState';

export default function NeedDocument({ feature = 'this feature' }) {
  return (
    <EmptyState
      title="Add study material first"
      description={`Upload a PDF so LearnMate can use ${feature} with your own syllabus or notes.`}
      action={
        <Link to="/upload" className={buttonClasses('primary')}>
          Upload a PDF
        </Link>
      }
    />
  );
}
