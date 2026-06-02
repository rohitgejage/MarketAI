import { useState } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

import {
  Search,
  Sparkles,
  Wand2,
  Copy,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';

const SEOGenerator = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return alert('Please enter product name');

    setLoading(true);

    try {
      const { data } = await API.post('/ai/generate', {
        toolType: 'seo',
        input: input.trim(),
      });

      setOutput(data.data.output);
    } catch (error) {
      alert(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] text-white px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-10">
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-5">
          <Search size={16} />
          AI SEO Generator
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
          SEO Title &
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            {' '}Meta Generator
          </span>
        </h1>

        <p className="text-gray-400 mt-4 text-base sm:text-lg max-w-2xl leading-relaxed">
          Generate SEO optimized titles, meta descriptions and ranking content instantly using AI.
        </p>
      </div>

      {/* Main Card */}
      <div className="max-w-5xl mx-auto">
        
        <div className="relative overflow-hidden rounded-[32px] bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl">
          
          {/* Top Gradient */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-500 to-cyan-500"></div>

          {/* Glow */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 blur-3xl rounded-full"></div>

          <div className="relative z-10 p-6 sm:p-8 lg:p-10">
            
            {/* Input Header */}
            <div className="flex items-center gap-3 mb-5">
              
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <BarChart3 className="text-white" size={22} />
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  SEO Topic or Product
                </h2>

                <p className="text-sm text-gray-400 mt-1">
                  Enter your product name, keyword or topic
                </p>
              </div>
            </div>

            {/* Textarea */}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Example: Best Wireless Gaming Headphones for Professional Gamers"
              className="w-full min-h-[180px] rounded-3xl bg-white/5 border border-white/10 text-white placeholder-gray-500 p-6 text-base sm:text-lg outline-none resize-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
            />

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="group mt-6 w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-500 to-cyan-500 text-white font-bold text-lg shadow-2xl shadow-emerald-500/20 hover:scale-[1.01] transition duration-300 disabled:opacity-70"
            >
              {loading ? (
                'Generating SEO Content...'
              ) : (
                <>
                  <Wand2
                    size={22}
                    className="group-hover:rotate-12 transition"
                  />

                  Generate SEO Content
                </>
              )}
            </button>

            {/* Loading */}
            {loading && (
              <div className="mt-8">
                <LoadingSpinner />
              </div>
            )}

            {/* Output */}
            {output && (
              
              <div className="mt-10">
                
                {/* Output Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                  
                  <div className="flex items-center gap-3">
                    
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                      <Sparkles className="text-white" size={22} />
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white">
                        SEO Output
                      </h3>

                      <p className="text-sm text-gray-400 mt-1">
                        AI optimized search engine content
                      </p>
                    </div>
                  </div>

                  {/* Copy Button */}
                  <button
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/15 transition"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2
                          size={18}
                          className="text-green-400"
                        />

                        <span className="text-green-400 font-medium">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy
                          size={18}
                          className="text-emerald-400"
                        />

                        <span className="text-white font-medium">
                          Copy
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* Output Box */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.03] border border-white/10 p-6 sm:p-8">
                  
                  <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 blur-3xl rounded-full"></div>

                  <div className="relative z-10 whitespace-pre-wrap text-gray-300 leading-relaxed text-base sm:text-lg">
                    {output}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SEOGenerator;