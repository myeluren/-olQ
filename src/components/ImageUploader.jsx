import React, { useState, useRef } from 'react';
import { Upload, Loader2, XCircle } from 'lucide-react';
import { performOCR, parseTaskInfo } from '../utils/ocr';

const ImageUploader = ({ onTaskParsed }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      // 预览图
      const imageUrl = URL.createObjectURL(file);
      
      // OCR 解析
      const text = await performOCR(imageUrl);
      const result = parseTaskInfo(text);

      if (result.error) {
        setError(result.error);
      } else {
        onTaskParsed({
          ...result,
          image: imageUrl
        });
        // 重置 input
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) {
      console.error(err);
      setError('图片解析失败，请尝试重新上传或手动录入');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8">
      <div 
        onClick={() => !loading && fileInputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all
          ${loading ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-200 hover:border-blue-400 hover:bg-blue-50/30'}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
        
        {loading ? (
          <>
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
            <p className="text-gray-600 font-medium">正在解析图片信息...</p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3">
              <Upload size={24} />
            </div>
            <p className="text-gray-800 font-bold text-lg">点击上传手机截图</p>
            <p className="text-gray-500 text-sm mt-1 text-center">
              自动识别任务标题、时间及状态
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 animate-in fade-in slide-in-from-top-2">
          <XCircle className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-bold mb-1">识别不完整</p>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
