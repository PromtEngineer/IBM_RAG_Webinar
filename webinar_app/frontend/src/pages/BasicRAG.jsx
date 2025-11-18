import React, { useState } from 'react';
import { ArrowRight, Database, Search, FileText, Sparkles, BarChart } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ResultsDisplay from '../components/ResultsDisplay';
import EmbeddingVisualizer from '../components/EmbeddingVisualizer';

const BasicRAG = () => {
    const [file, setFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, success
    const [filePath, setFilePath] = useState(null);

    const [processing, setProcessing] = useState(false);
    const [collectionName, setCollectionName] = useState(null);
    const [chunks, setChunks] = useState([]);
    const [embeddingPreview, setEmbeddingPreview] = useState(null);
    const [numChunks, setNumChunks] = useState(0);

    const [query, setQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [results, setResults] = useState([]);
    const [queryEmbedding, setQueryEmbedding] = useState(null);

    const [generating, setGenerating] = useState(false);
    const [answer, setAnswer] = useState(null);

    const handleUpload = async (uploadedFile) => {
        setUploadStatus('uploading');
        const formData = new FormData();
        formData.append('file', uploadedFile);

        try {
            const res = await fetch('http://localhost:8000/api/upload', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();
            setFile(uploadedFile);
            setFilePath(data.file_path);
            setUploadStatus('success');
        } catch (error) {
            console.error('Upload failed', error);
            setUploadStatus('idle');
        }
    };

    const handleProcess = async () => {
        if (!filePath) return;
        setProcessing(true);
        try {
            const res = await fetch('http://localhost:8000/api/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ file_path: filePath }),
            });
            const data = await res.json();
            setCollectionName(data.collection_name);
            setChunks(data.preview_chunks);
            setEmbeddingPreview(data.embedding_preview);
            setNumChunks(data.num_chunks);
        } catch (error) {
            console.error('Processing failed', error);
        } finally {
            setProcessing(false);
        }
    };

    const handleSearch = async () => {
        if (!query || !collectionName) return;
        setSearching(true);
        try {
            const res = await fetch('http://localhost:8000/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    collection_name: collectionName,
                    top_k: 5
                }),
            });
            const data = await res.json();
            setResults(data.results);
            setQueryEmbedding(data.query_embedding);
            setAnswer(null); // Reset answer on new search
        } catch (error) {
            console.error('Search failed', error);
        } finally {
            setSearching(false);
        }
    };

    const handleGenerate = async () => {
        if (!query || results.length === 0) return;
        setGenerating(true);
        try {
            const res = await fetch('http://localhost:8000/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    context_chunks: results.map(r => r.content)
                }),
            });
            const data = await res.json();
            setAnswer(data.answer);
        } catch (error) {
            console.error('Generation failed', error);
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold mb-2">Basic RAG Pipeline</h2>
                <p className="text-gray-400">Upload a document, chunk it, and perform semantic search.</p>
            </div>

            {/* Step 1: Upload */}
            <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">1</div>
                    <h3 className="text-xl font-semibold">Document Ingestion</h3>
                </div>
                <FileUpload onUpload={handleUpload} status={uploadStatus} fileName={file?.name} />
            </section>

            {/* Step 2: Processing */}
            {uploadStatus === 'success' && (
                <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">2</div>
                        <h3 className="text-xl font-semibold">Chunking & Embedding</h3>
                    </div>

                    {!collectionName ? (
                        <button
                            onClick={handleProcess}
                            disabled={processing}
                            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {processing ? (
                                <>Processing Document...</>
                            ) : (
                                <>
                                    <Database size={20} />
                                    Process Document
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-green-400 bg-green-400/10 p-4 rounded-lg border border-green-400/20">
                                <Database size={20} />
                                <span>Document processed and indexed successfully!</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-950 p-4 rounded-lg border border-gray-800">
                                    <div className="flex items-center gap-2 text-gray-400 mb-2">
                                        <FileText size={16} />
                                        <span className="text-sm font-medium">Total Chunks</span>
                                    </div>
                                    <div className="text-2xl font-bold text-white">{numChunks}</div>
                                </div>
                                <div className="bg-gray-950 p-4 rounded-lg border border-gray-800">
                                    <div className="flex items-center gap-2 text-gray-400 mb-2">
                                        <BarChart size={16} />
                                        <span className="text-sm font-medium">Embedding Dimensions</span>
                                    </div>
                                    <div className="text-2xl font-bold text-white">{embeddingPreview ? embeddingPreview.length : 'N/A'}</div>
                                </div>
                            </div>

                            {embeddingPreview && (
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Embedding Visualization (First Chunk)</h4>
                                    <EmbeddingVisualizer embedding={embeddingPreview} />
                                </div>
                            )}

                            <div className="mt-4">
                                <h4 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Chunk Preview</h4>
                                <div className="grid grid-cols-3 gap-4">
                                    {chunks.map((chunk, i) => (
                                        <div key={i} className="bg-gray-950 p-3 rounded border border-gray-800 text-xs text-gray-400 font-mono h-32 overflow-hidden relative">
                                            {chunk}
                                            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-gray-950 to-transparent" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Step 3: Retrieval */}
            {collectionName && (
                <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">3</div>
                        <h3 className="text-xl font-semibold">Semantic Retrieval</h3>
                    </div>

                    <div className="flex gap-2 mb-6">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Ask a question about your document..."
                            className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button
                            onClick={handleSearch}
                            disabled={searching || !query}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {searching ? 'Searching...' : <><Search size={20} /> Search</>}
                        </button>
                    </div>

                    {queryEmbedding && (
                        <div className="mb-6">
                            <h4 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Query Embedding</h4>
                            <EmbeddingVisualizer embedding={queryEmbedding} className="mb-4" />
                        </div>
                    )}

                    <ResultsDisplay results={results} />
                </section>
            )}

            {/* Step 4: Generation */}
            {results.length > 0 && (
                <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold">4</div>
                        <h3 className="text-xl font-semibold">Generation</h3>
                    </div>

                    {!answer ? (
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {generating ? (
                                <>Generating Answer...</>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Generate Answer
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="bg-gray-950 border border-gray-800 rounded-xl p-6">
                            <div className="flex items-center gap-2 text-pink-400 mb-4">
                                <Sparkles size={20} />
                                <h4 className="font-semibold">Generated Answer</h4>
                            </div>
                            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{answer}</p>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default BasicRAG;
