import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCollection } from './useCollection';

// Shared by every page that works on one uploaded document. Reads ?docId= and ?topic= from the URL
// so dashboard links such as "Take a targeted quiz" arrive with the right choices selected.
export function useDocumentSelection() {
  const [params] = useSearchParams();
  const { data, loading, error } = useCollection('documents', { orderField: 'createdAt' });
  const documents = useMemo(() => data.filter((item) => item.status === 'ready'), [data]);

  const [chosenId, setChosenId] = useState(params.get('docId') ?? '');
  const [topic, setTopic] = useState(params.get('topic') ?? '');

  const selectedDoc = documents.find((item) => item.id === chosenId) ?? documents[0] ?? null;

  const changeDoc = (id) => {
    setChosenId(id);
    setTopic('');
  };

  return { documents, loading, error, selectedDoc, docId: selectedDoc?.id ?? '', changeDoc, topic, setTopic };
}
