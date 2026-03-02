import { useState, useRef } from 'react';
import { DocumentArrowUpIcon, TrashIcon, DocumentIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { documentsAPI } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

interface Document {
  id: number;
  filename: string;
  file_url: string;
  file_type: string;
  file_size: number;
  document_type: string;
  description?: string;
  created_at: string;
}

interface DocumentUploadProps {
  entityType: 'contract' | 'project' | 'client';
  entityId: number;
  documents: Document[];
  onDocumentsChange: () => void;
  documentTypes?: { value: string; label: string }[];
}

const DEFAULT_DOCUMENT_TYPES = [
  { value: 'contrato', label: 'Contrato' },
  { value: 'factura', label: 'Factura' },
  { value: 'presupuesto', label: 'Presupuesto' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'plano', label: 'Plano' },
  { value: 'otro', label: 'Otro' },
];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (fileType: string): string => {
  const icons: Record<string, string> = {
    pdf: 'text-red-500',
    doc: 'text-blue-500',
    docx: 'text-blue-500',
    xls: 'text-green-500',
    xlsx: 'text-green-500',
    jpg: 'text-purple-500',
    jpeg: 'text-purple-500',
    png: 'text-purple-500',
  };
  return icons[fileType] || 'text-gray-500';
};

export default function DocumentUpload({
  entityType,
  entityId,
  documents,
  onDocumentsChange,
  documentTypes = DEFAULT_DOCUMENT_TYPES,
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState('otro');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { hasRole } = useAuth();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('El archivo es demasiado grande. Maximo 10MB.');
      return;
    }

    // Validate file type
    const allowedTypes = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !allowedTypes.includes(ext)) {
      toast.error(`Tipo de archivo no permitido. Permitidos: ${allowedTypes.join(', ')}`);
      return;
    }

    setUploading(true);
    try {
      await documentsAPI.upload(file, entityType, entityId, selectedType, description || undefined);
      toast.success('Archivo subido correctamente');
      onDocumentsChange();
      setDescription('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId: number) => {
    if (!confirm('Esta seguro de eliminar este documento?')) return;

    try {
      await documentsAPI.delete(docId);
      toast.success('Documento eliminado');
      onDocumentsChange();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar el documento');
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Form */}
      <div
        className="rounded-lg border-2 border-dashed p-4 transition-colors"
        style={{
          borderColor: 'var(--color-border)',
          backgroundColor: 'var(--color-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
              Tipo de Documento
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--color-background)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              {documentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
              Descripcion (opcional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripcion del archivo"
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--color-background)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            />
          </div>
          <div className="flex items-end">
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
              style={{
                backgroundColor: uploading ? 'var(--color-text-secondary)' : 'var(--color-primary)',
                color: 'var(--color-primary-foreground)',
              }}
            >
              <DocumentArrowUpIcon className="h-5 w-5" />
              {uploading ? 'Subiendo...' : 'Subir Archivo'}
            </label>
          </div>
        </div>
        <p className="mt-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Formatos: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX. Max 10MB.
        </p>
      </div>

      {/* Documents List */}
      {documents.length > 0 && (
        <div
          className="rounded-lg border"
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-card)',
          }}
        >
          <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <h4 className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              Documentos ({documents.length})
            </h4>
          </div>
          <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <DocumentIcon className={`h-8 w-8 flex-shrink-0 ${getFileIcon(doc.file_type)}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                      {doc.filename}
                    </p>
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700">
                        {documentTypes.find((t) => t.value === doc.document_type)?.label || doc.document_type}
                      </span>
                      <span>{formatFileSize(doc.file_size)}</span>
                      <span>{new Date(doc.created_at).toLocaleDateString('es-AR')}</span>
                    </div>
                    {doc.description && (
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                        {doc.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    title="Descargar"
                  >
                    <ArrowDownTrayIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
                  </a>
                  {hasRole(['admin']) && (
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Eliminar"
                    >
                      <TrashIcon className="h-5 w-5 text-red-500" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {documents.length === 0 && (
        <div
          className="text-center py-8 rounded-lg"
          style={{ backgroundColor: 'var(--color-card)' }}
        >
          <DocumentIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            No hay documentos adjuntos
          </p>
        </div>
      )}
    </div>
  );
}
