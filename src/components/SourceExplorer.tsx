import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
  ProjectFileCategory,
  downloadAndroidProjectZip,
} from '../data/androidFiles';

const CATEGORIES: ('All' | ProjectFileCategory)[] = [
  'All',
  'Compose UI',
  'Services & Utils',
  'Data & Room',
  'Gradle & Config',
];

export const SourceExplorer: React.FC = () => {
  const [category, setCategory] = useState<'All' | ProjectFileCategory>('All');
  const [selectedFile, setSelectedFile] = useState<AndroidProjectFile>(
    ANDROID_PROJECT_FILES[0]
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const visibleFiles = useMemo(() => {
    if (category === 'All') return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter((f) => f.category === category);
  }, [category]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedFile.content);
    setCopiedPath(selectedFile.path);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  const lines = useMemo(
    () => selectedFile.content.split('\n'),
    [selectedFile.content]
  );

  return (
    <div className="space-y-4">
      {/* Category Filter + Download Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#1E1F29] border border-[#2D2F45]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#28293D] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => downloadAndroidProjectZip()}
          className="px-4 py-2 rounded-xl bg-[#28293D] border border-[#3C3E58] hover:border-[#06B6D4] text-xs font-semibold text-[#F8FAFC] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#06B6D4]" />
          <span>Download All {ANDROID_PROJECT_FILES.length} Files (.zip)</span>
        </button>
      </div>

      {/* File Tree + Code Viewer Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left File Tree */}
        <div className="lg:col-span-4 rounded-2xl bg-[#1E1F29] border border-[#2D2F45] overflow-hidden flex flex-col max-h-[680px]">
          <div className="px-4 py-3 border-b border-[#2D2F45] flex items-center justify-between text-xs font-semibold text-[#94A3B8]">
            <span>Project Files</span>
            <span className="tabular-nums">{visibleFiles.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#28293D]">
            {visibleFiles.map((file) => {
              const active = file.path === selectedFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full px-4 py-2.5 text-left transition-colors flex items-start gap-2.5 cursor-pointer ${
                    active ? 'bg-[#28293D]' : 'hover:bg-[#232434]'
                  }`}
                >
                  <FileCode2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? 'text-[#06B6D4]' : 'text-[#94A3B8]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium truncate ${
                        active ? 'text-[#F8FAFC]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {file.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                      {file.path}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Viewer */}
        <div className="lg:col-span-8 rounded-2xl bg-[#1E1F29] border border-[#2D2F45] overflow-hidden flex flex-col max-h-[680px]">
          <div className="px-4 py-3 border-b border-[#2D2F45] flex flex-wrap items-center justify-between gap-3 bg-[#232436]">
            <div className="min-w-0">
              <div className="text-sm font-mono font-medium text-[#F8FAFC] truncate">
                {selectedFile.path}
              </div>
              <div className="text-xs text-[#94A3B8] mt-0.5">
                {selectedFile.description}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-[#28293D] border border-[#3C3E58] hover:border-[#A855F7] text-xs font-medium text-[#F8FAFC] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-[#28293D]/45">
                    <td className="pr-4 text-right select-none text-[#475569] tabular-nums w-10 align-top">
                      {idx + 1}
                    </td>
                    <td className="text-[#E2E8F0] whitespace-pre">{line}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
