import { useState } from 'react';
import Header from './components/Header';
import ResearchArchive from './components/ResearchArchive';
import ContentStudio from './components/ContentStudio';
import { INITIAL_RESEARCH_ITEMS, INITIAL_CONTENT_IDEAS } from './data/sampleData';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [researchItems] = useState(INITIAL_RESEARCH_ITEMS);
  const [ideas, setIdeas] = useState(INITIAL_CONTENT_IDEAS);

  const handleAddIdea = (newIdea) => {
    setIdeas((prev) => [newIdea, ...prev]);
  };

  const handleUpdateIdea = (id, updatedFields) => {
    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
  };

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <Header activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'archive' ? (
          <ResearchArchive items={researchItems} />
        ) : (
          <ContentStudio
            ideas={ideas}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>© 2026 Prof. Ashley&apos;s Research Archive · Department of English Language &amp; Literature</p>
      </footer>
    </div>
  );
}
