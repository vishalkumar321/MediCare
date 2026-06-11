export default function FilePreview({ fileData, fileType, fileName }) {
  if (!fileData || !fileType) {
    return (
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: 12,
        border: '1px dashed rgba(255,255,255,0.12)',
        padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 14,
      }}>
        No file attached
      </div>
    );
  }

  const src = `data:${fileType};base64,${fileData}`;

  if (fileType === 'application/pdf') {
    return (
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
        <iframe
          src={src}
          title={fileName || 'PDF Preview'}
          style={{ width: '100%', height: 600, border: 'none', background: '#1f2937' }}
        />
      </div>
    );
  }

  if (fileType.startsWith('image/')) {
    return (
      <div style={{ borderRadius: 12, overflow: 'hidden', background: '#1f2937', textAlign: 'center' }}>
        <img
          src={src}
          alt={fileName || 'Health Record'}
          style={{ maxWidth: '100%', maxHeight: 600, objectFit: 'contain' }}
        />
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', borderRadius: 12,
      padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: 14,
    }}>
      Preview not available for this file type.
    </div>
  );
}
