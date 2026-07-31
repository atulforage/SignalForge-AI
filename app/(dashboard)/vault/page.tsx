'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  File,
  Search,
  Filter,
  Trash2,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Database,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function KnowledgeVaultPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch documents
  const { data, isLoading } = useQuery({
    queryKey: ['documents', search, fileTypeFilter, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (fileTypeFilter !== 'all') params.append('type', fileTypeFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const res = await fetch(`/api/documents?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load documents');
      return res.json();
    },
  });

  // Reindex mutation
  const reindexMutation = useMutation({
    mutationFn: async (docId: string) => {
      const res = await fetch(`/api/documents/${docId}/reindex`, { method: 'POST' });
      if (!res.ok) throw new Error('Re-indexing failed');
      return res.json();
    },
    onSuccess: () => {
      showToast('Document re-indexed successfully!');
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (docId: string) => {
      const res = await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed');
      return res.json();
    },
    onSuccess: () => {
      showToast('Document deleted from vault.');
      setSelectedDoc(null);
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  // Handle file drop / select
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('file', files[i]);
    }

    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Upload failed');

      showToast(`Uploaded ${result.documents.length} document(s) successfully!`);
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    } catch (err: any) {
      showToast(err.message || 'Upload error', 'error');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Helper for file type icon
  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className="w-5 h-5 text-rose-400" />;
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    return <File className="w-5 h-5 text-forge-cyan" />;
  };

  const docs = data?.documents || [];

  return (
    <div className="space-y-8">
      {/* Upload Drag & Drop Area */}
      <Card className="border-dashed border-2 border-forge-cyan/40 bg-slate-900/40 p-8 text-center relative overflow-hidden group">
        <input
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.csv,.xlsx"
          onChange={handleFileUpload}
          disabled={isUploading}
          className="absolute inset-0 opacity-0 cursor-pointer z-10"
        />
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-forge-cyan/15 border border-forge-cyan/30 flex items-center justify-center text-forge-cyan group-hover:scale-110 transition-transform duration-300">
            {isUploading ? <Loader2 className="w-7 h-7 animate-spin" /> : <UploadCloud className="w-7 h-7" />}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {isUploading ? 'Processing & Indexing Documents...' : 'Drag & Drop Enterprise Documents'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Supports <strong className="text-white font-mono">PDF, DOCX, TXT, CSV, XLSX</strong> up to 20MB
            </p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Badge variant="cyan">PDF Text Extraction</Badge>
            <Badge variant="violet">Mammoth DOCX</Badge>
            <Badge variant="emerald">PapaParse / SheetJS</Badge>
          </div>
        </div>
      </Card>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vault documents..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 focus:border-forge-cyan text-white text-xs outline-none"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={fileTypeFilter}
            onChange={(e) => setFileTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All File Types</option>
            <option value="pdf">PDF</option>
            <option value="docx">Word (.docx)</option>
            <option value="spreadsheet">Spreadsheet (CSV/XLSX)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Indexed">Indexed</option>
            <option value="Extracting">Extracting</option>
            <option value="Chunking">Chunking</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Document Grid / Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
              <tr>
                <th className="p-4">Document</th>
                <th className="p-4">Size</th>
                <th className="p-4">Chunks</th>
                <th className="p-4">Status</th>
                <th className="p-4">Uploaded</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-mono">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-forge-cyan mb-2" /> Loading Vault...
                  </td>
                </tr>
              ) : docs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500 font-mono space-y-2">
                    <Database className="w-8 h-8 text-slate-600 mx-auto" />
                    <p>No documents found matching filters.</p>
                  </td>
                </tr>
              ) : (
                docs.map((doc: any) => (
                  <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 flex items-center gap-3 font-medium text-white">
                      {getFileIcon(doc.filename)}
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm truncate max-w-xs">{doc.title}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{doc.filename}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-400">{(doc.fileSize / 1024 / 1024).toFixed(2)} MB</td>
                    <td className="p-4 font-mono font-bold text-forge-cyan">{doc.chunkCount}</td>
                    <td className="p-4">
                      <Badge
                        variant={
                          doc.status === 'Indexed' ? 'emerald' : doc.status === 'Failed' ? 'rose' : 'cyan'
                        }
                      >
                        {doc.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-slate-400 font-mono">{new Date(doc.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-forge-cyan transition-colors"
                        title="Preview Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => reindexMutation.mutate(doc.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                        title="Re-Index Document"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(doc.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-400 transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full p-6 space-y-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                {getFileIcon(selectedDoc.filename)}
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedDoc.title}</h3>
                  <span className="text-xs font-mono text-slate-400">{selectedDoc.filename}</span>
                </div>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-500">Status</span>
                  <p className="text-forge-emerald font-bold mt-1">{selectedDoc.status}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-500">Indexed Chunks</span>
                  <p className="text-forge-cyan font-bold mt-1">{selectedDoc.chunkCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-500">File Size</span>
                  <p className="text-white font-bold mt-1">{(selectedDoc.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Executive Content Summary</h4>
                <p className="p-3 rounded-xl bg-slate-900 text-slate-300 leading-relaxed">
                  {selectedDoc.summary || 'Summary unavailable.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelectedDoc(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
