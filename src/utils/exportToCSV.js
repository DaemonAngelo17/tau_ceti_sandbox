export const exportToCSV = (history) => {
  const headers = ['time', 'astro', 'tau', 'apex', 'resistance'];
  const csvRows = [headers.join(',')];
  
  history.forEach(row => {
    const values = headers.map(header => {
      const val = row[header];
      return (val !== undefined && val !== null) ? val : 0;
    });
    csvRows.push(values.join(','));
  });

  const csvData = csvRows.join('\n');
  const blob = new Blob([csvData], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', 'success_log.csv');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};
