import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { updateTopics } from '../services/documentService';
import Button from './ui/Button';
import SelectField from './ui/SelectField';

// Document and topic selects used across the feature pages.
// When a document has no topics yet, offers to detect them from its text.
export default function DocumentPicker({ selection, allowWholeDocument = true, children }) {
  const { documents, selectedDoc, changeDoc, topic, setTopic } = selection;
  const { user } = useAuth();
  const { notify } = useToast();
  const [detecting, setDetecting] = useState(false);

  async function detectTopics() {
    setDetecting(true);
    try {
      const data = await apiRequest('/api/ai/topics', { method: 'POST', body: { docId: selectedDoc.id } });
      await updateTopics(user.uid, selectedDoc.id, data.topics);
      notify('Topics detected.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setDetecting(false);
    }
  }

  const topics = selectedDoc?.topics ?? [];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SelectField
        label="Study material"
        value={selectedDoc?.id ?? ''}
        onChange={(event) => changeDoc(event.target.value)}
        options={documents.map((item) => ({ value: item.id, label: item.title }))}
      />

      {topics.length > 0 ? (
        <SelectField
          label="Chapter or topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          options={[
            ...(allowWholeDocument ? [{ value: '', label: 'Whole document' }] : []),
            ...topics.map((name) => ({ value: name, label: name })),
          ]}
        />
      ) : (
        <div>
          <span className="mb-1.5 block text-sm font-medium">Chapter or topic</span>
          <Button variant="secondary" onClick={detectTopics} loading={detecting} className="w-full">
            Detect topics
          </Button>
        </div>
      )}

      {children}
    </div>
  );
}
