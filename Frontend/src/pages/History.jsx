import { useState, useEffect } from 'react';
import API from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';

import {
  History as HistoryIcon,
  Sparkles,
  CalendarDays,
  FileText,
} from 'lucide-react';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await API.get('/ai/history');
        setHistory(data.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] text-white px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="mb-10">
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-5">
          <HistoryIcon size={16} />
          AI Content History
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
          Generation
          <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            {' '}History
          </span>
        </h1>

        <p className="text-gray-400 mt-4 text-base sm:text-lg max-w-2xl">
          View all your previously generated AI content and outputs in one place.
        </p>
      </div>

      {/* History Container */}
      <div className="relative overflow-hidden rounded-[32px] bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl">
        
        {/* Top Border Gradient */}
        <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>

        {history.length === 0 ? (
          
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
            
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-cyan-500/20 mb-8">
              <Sparkles className="text-white" size={40} />
            </div>

            <h2 className="text-3xl font-bold text-white">
              No Generations Yet
            </h2>

            <p className="text-gray-400 mt-4 max-w-md leading-relaxed">
              Start using AI tools to generate content. Your complete history will appear here.
            </p>
          </div>

        ) : (
          
          <div className="divide-y divide-white/10">
            
            {history.map((item, index) => (
              
              <div
                key={item._id}
                className="group relative p-6 sm:p-8 hover:bg-white/[0.03] transition duration-300"
              >
                
                {/* Glow Effect */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition duration-500"></div>

                <div className="relative z-10">
                  
                  {/* Top Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    
                    {/* Tool Type */}
                    <div className="flex items-center gap-4">
                      
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                        <FileText className="text-white" size={24} />
                      </div>

                      <div>
                        <h3 className="text-xl font-bold capitalize text-white">
                          {item.toolType}
                        </h3>

                        <p className="text-sm text-gray-400 mt-1">
                          AI Generated Content
                        </p>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-2 text-gray-400 text-sm bg-white/5 border border-white/10 px-4 py-2 rounded-xl w-fit">
                      <CalendarDays size={16} />
                      
                      {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Input */}
                  <div className="mt-7">
                    
                    <h4 className="text-sm uppercase tracking-wider text-cyan-400 font-semibold mb-3">
                      Input
                    </h4>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-gray-300 leading-relaxed">
                      {item.input}
                    </div>
                  </div>

                  {/* Output */}
                  <div className="mt-6">
                    
                    <h4 className="text-sm uppercase tracking-wider text-purple-400 font-semibold mb-3">
                      Output
                    </h4>

                    <div className="bg-gradient-to-br from-white/5 to-white/[0.03] border border-white/10 rounded-2xl p-5 text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {item.output}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;