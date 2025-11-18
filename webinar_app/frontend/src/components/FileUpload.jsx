import React, { useRef } from 'react';
import { Upload, File, CheckCircle, Loader2 } from 'lucide-react';
import clsx from 'clsx';

const FileUpload = ({ onUpload, status, fileName }) => {
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            onUpload(file);
        }
    };

    return (
        <div className="w-full">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf"
            />

            <div
                onClick={() => status !== 'uploading' && fileInputRef.current.click()}
                className={clsx(
                    "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200",
                    status === 'uploading' ? "border-blue-500 bg-blue-500/10 cursor-wait" :
                        status === 'success' ? "border-green-500 bg-green-500/10" :
                            "border-gray-700 hover:border-blue-500 hover:bg-gray-800"
                )}
            >
                {status === 'uploading' ? (
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
                ) : status === 'success' ? (
                    <CheckCircle className="w-10 h-10 text-green-500 mb-3" />
                ) : (
                    <Upload className="w-10 h-10 text-gray-400 mb-3" />
                )}

                <h3 className="text-lg font-semibold mb-1">
                    {status === 'success' ? fileName : "Upload Document"}
                </h3>
                <p className="text-sm text-gray-400">
                    {status === 'success' ? "Ready for processing" : "Click to select a PDF file"}
                </p>
            </div>
        </div>
    );
};

export default FileUpload;
