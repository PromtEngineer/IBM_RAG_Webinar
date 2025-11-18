import React from 'react';
import { motion } from 'framer-motion';
import EmbeddingVisualizer from './EmbeddingVisualizer';

const ResultsDisplay = ({ results }) => {
    if (!results || results.length === 0) return null;

    return (
        <div className="space-y-4 mt-6">
            <h3 className="text-lg font-semibold text-gray-200">Retrieval Results</h3>
            <div className="grid gap-4">
                {results.map((result, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-blue-500/50 transition-colors"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-mono text-blue-400 bg-blue-400/10 px-2 py-1 rounded">
                                Score: {result.score.toFixed(4)}
                            </span>
                            <span className="text-xs text-gray-500">
                                Page {result.metadata?.page_label || result.metadata?.page || '?'}
                            </span>
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed mb-3">
                            {result.content}
                        </p>
                        {result.embedding && (
                            <div className="mt-3 pt-3 border-t border-gray-800">
                                <EmbeddingVisualizer embedding={result.embedding} height={20} />
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ResultsDisplay;
