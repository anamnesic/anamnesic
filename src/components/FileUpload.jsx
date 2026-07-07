import { useState } from 'react';
import { fileToBase64, MAX_FILE_SIZE, ALLOWED_TYPES } from '../utils/fileUpload';
import { Upload, X, FileImage, AlertCircle } from 'lucide-react';

export default function FileUpload({ onUpload, maxFiles = 5, existingFiles = [] }) {
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files);
    if (existingFiles.length + files.length > maxFiles) {
      setError(`Máximo de ${maxFiles} arquivos`);
      return;
    }

    setError('');
    setUploading(true);
    try {
      const results = [];
      for (const file of files) {
        const base64 = await fileToBase64(file);
        results.push({ name: file.name, type: file.type, size: file.size, data: base64 });
      }
      onUpload(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const sizeMB = (MAX_FILE_SIZE / 1024 / 1024).toFixed(0);

  return (
    <div>
      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-teal-400 hover:bg-teal-50/50 transition">
        <Upload className="w-6 h-6 text-gray-400 mb-1" />
        <span className="text-sm text-gray-500">
          {uploading ? 'Enviando...' : 'Clique para enviar'}
        </span>
        <span className="text-xs text-gray-400 mt-0.5">
          JPG, PNG, WebP ou PDF • Máx {sizeMB}MB por arquivo
        </span>
        <input type="file" className="hidden" multiple accept={ALLOWED_TYPES.join(',')}
          onChange={handleFiles} disabled={uploading} />
      </label>

      {error && (
        <div className="flex items-center gap-2 mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {error}
        </div>
      )}
    </div>
  );
}

export function FilePreview({ files, onRemove }) {
  if (!files?.length) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {files.map((file, i) => (
        <div key={i} className="relative group w-20 h-20 rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
          {file.type?.startsWith('image/') ? (
            <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-1">
              <FileImage className="w-6 h-6 text-gray-400" />
              <span className="text-[10px] text-gray-500 truncate w-full text-center mt-1">{file.name}</span>
            </div>
          )}
          {onRemove && (
            <button onClick={() => onRemove(i)}
              className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              aria-label="Remover arquivo">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
