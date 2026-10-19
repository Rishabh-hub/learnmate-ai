import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Renders Markdown from the AI. Raw HTML is not rendered, so model output cannot inject markup.
export default function Markdown({ children }) {
  return (
    <div className="markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
