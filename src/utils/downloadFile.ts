const downloadBlobInBrowser = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const saveOrDownloadPdf = async (blob: Blob, fileName: string): Promise<'native' | 'browser'> => {
  downloadBlobInBrowser(blob, fileName);
  return 'browser';
};
