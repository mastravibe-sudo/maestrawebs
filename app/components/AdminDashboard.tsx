'use client';
import { useState } from 'react';

interface Submission {
  id: number;
  name: string;
  email: string;
  subject?: string;
  message: string;
  date: string;
  status: 'new' | 'read' | 'replied';
  type: 'contact' | 'career' | 'subscriber';
}

// Mock Data (Baad mein real backend se replace hoga)
const mockData: Submission[] = [
  { 
    id: 1, 
    name: "John Smith", 
    email: "john@company.com", 
    subject: "Website Development", 
    message: "Need a full-stack website with modern design...", 
    date: "2025-06-05", 
    status: "new", 
    type: "contact" 
  },
  { 
    id: 2, 
    name: "Ayesha Khan", 
    email: "ayesha@gmail.com", 
    subject: "React Developer Position", 
    message: "Experienced frontend developer with 4+ years...", 
    date: "2025-06-04", 
    status: "read", 
    type: "career" 
  },
  { 
    id: 3, 
    name: "Ali Hassan", 
    email: "ali@business.com", 
    message: "", 
    date: "2025-06-03", 
    status: "new", 
    type: "subscriber" 
  },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'contact' | 'career' | 'subscriber'>('contact');
  const [data, setData] = useState<Submission[]>(mockData);
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<Submission | null>(null);

  const filteredData = data
    .filter(item => item.type === activeTab)
    .filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase()) || 
      item.email.toLowerCase().includes(search.toLowerCase())
    );

  const markAsRead = (id: number) => {
    setData(data.map(item => 
      item.id === id ? { ...item, status: 'read' } : item
    ));
  };

  const deleteItem = (id: number) => {
    if (confirm('Delete this submission?')) {
      setData(data.filter(item => item.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Subject', 'Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(item => 
        `"${item.name}","${item.email}","${item.subject || ''}","${item.date}","${item.status}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTab}-submissions-${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar */}
      <div className="w-72 bg-[#111] border-r border-gray-800 p-6 fixed h-screen overflow-y-auto">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
            M
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Maestra Admin</h1>
            <p className="text-xs text-gray-500 -mt-1">Vibe of Excellence</p>
          </div>
        </div>

        <nav className="space-y-2">
          {[
            { label: '📩 Contact Messages', key: 'contact' as const },
            { label: '💼 Career Applications', key: 'career' as const },
            { label: '📧 Newsletter Subscribers', key: 'subscriber' as const }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full text-left px-6 py-4 rounded-2xl transition-all flex items-center gap-3 text-lg ${
                activeTab === tab.key 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' 
                  : 'hover:bg-gray-900 text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 p-10">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-4xl font-bold capitalize mb-1">{activeTab} Management</h2>
            <p className="text-gray-400">Total Submissions: <span className="text-purple-400 font-semibold">{filteredData.length}</span></p>
          </div>
          
          <button 
            onClick={exportCSV}
            className="flex items-center gap-3 bg-white/10 hover:bg-white/20 px-8 py-3.5 rounded-2xl transition-all font-medium"
          >
            📤 Export CSV
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by name or email..."
          className="w-full bg-[#1a1a1a] border border-gray-700 rounded-2xl px-6 py-4 mb-8 focus:border-purple-500 outline-none text-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="bg-[#1a1a1a] rounded-3xl overflow-hidden border border-gray-800">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left p-6 font-semibold">Name</th>
                <th className="text-left p-6 font-semibold">Email</th>
                <th className="text-left p-6 font-semibold">Date</th>
                <th className="text-left p-6 font-semibold">Status</th>
                <th className="text-right p-6 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map(item => (
                  <tr key={item.id} className="border-b border-gray-800 hover:bg-gray-900/70 transition-colors">
                    <td className="p-6 font-medium">{item.name}</td>
                    <td className="p-6 text-purple-400">{item.email}</td>
                    <td className="p-6 text-gray-400">{item.date}</td>
                    <td className="p-6">
                      <span className={`inline-block px-5 py-1 rounded-full text-sm font-medium ${
                        item.status === 'new' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-6 text-right space-x-4">
                      <button 
                        onClick={() => setSelectedItem(item)}
                        className="text-blue-400 hover:text-blue-500 font-medium"
                      >
                        View
                      </button>
                      <button 
                        onClick={() => markAsRead(item.id)}
                        className="text-amber-400 hover:text-amber-500 font-medium"
                      >
                        Mark Read
                      </button>
                      <button 
                        onClick={() => deleteItem(item.id)}
                        className="text-red-400 hover:text-red-500 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-gray-500">
                    No submissions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] w-full max-w-2xl rounded-3xl p-10 border border-purple-500/30">
            <h3 className="text-3xl font-bold mb-8">Submission Details</h3>
            
            <div className="space-y-6 text-lg">
              <div><strong className="text-gray-400">Name:</strong><br />{selectedItem.name}</div>
              <div><strong className="text-gray-400">Email:</strong><br />{selectedItem.email}</div>
              {selectedItem.subject && (
                <div><strong className="text-gray-400">Subject:</strong><br />{selectedItem.subject}</div>
              )}
              {selectedItem.message && (
                <div><strong className="text-gray-400">Message:</strong><br />{selectedItem.message}</div>
              )}
              <div><strong className="text-gray-400">Date:</strong><br />{selectedItem.date}</div>
            </div>

            <div className="flex gap-4 mt-10">
              <button 
                onClick={() => setSelectedItem(null)}
                className="flex-1 py-4 bg-gray-800 hover:bg-gray-700 rounded-2xl transition-all font-semibold"
              >
                Close
              </button>
              <a 
                href={`mailto:${selectedItem.email}?subject=Re: ${selectedItem.subject || 'Your Submission'}`}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-2xl text-center font-semibold transition-all"
              >
                Reply via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}