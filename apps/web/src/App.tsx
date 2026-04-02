import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import GraphCanvas from './components/graph/GraphCanvas';
import DetailPanel from './components/panels/DetailPanel';
import CommandBar from './components/search/CommandBar';

export default function App() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-gray-950 text-gray-100">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <GraphCanvas />
        </main>
        <DetailPanel />
      </div>
      <CommandBar />
    </div>
  );
}
